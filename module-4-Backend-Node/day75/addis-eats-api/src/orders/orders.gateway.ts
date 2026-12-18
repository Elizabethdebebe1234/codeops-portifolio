import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from "@nestjs/websockets";
import { OnEvent } from "@nestjs/event-emitter";
import { Logger } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { Server, Socket } from "socket.io";
import { OrderService } from "./orders.service";
import { OrderPolicy } from "./order-policy";
import type { AuthUser } from "./order-policy";

@WebSocketGateway({
  namespace: "/orders",
  cors: {
    origin: process.env.WEB_ORIGIN || true,
    credentials: true,
  },
})
export class OrdersGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  private server!: Server;

  private readonly logger = new Logger(OrdersGateway.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly orderService: OrderService,
    private readonly orderPolicy: OrderPolicy,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers.authorization?.replace(
          /^Bearer\s+/i,
          "",
        );

      if (!token) {
        throw new Error("Missing token");
      }

      const payload = await this.jwtService.verifyAsync(token);

      const userId = String(
        payload.sub ?? payload.userId ?? payload.id,
      );

      if (!userId || userId === "undefined") {
        throw new Error("Invalid user ID");
      }

      const roles = Array.isArray(payload.roles)
        ? payload.roles
        : payload.role
          ? [payload.role]
          : [];

      const user: AuthUser = {
        id: userId,
        email: payload.email ?? "",
        roles,
      };

      client.data.user = user;

      await client.join(`user:${userId}`);

      this.logger.log(`Connected user ${userId}`);
    } catch (error) {
      this.logger.warn(`Rejected socket ${client.id}`);
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Disconnected socket ${client.id}`);
  }

  @SubscribeMessage("watchOrder")
  watchOrder(
    @MessageBody() data: { orderId: number },
    @ConnectedSocket() client: Socket,
  ) {
    const orderId = Number(data?.orderId);
    const user = client.data.user as AuthUser | undefined;

    if (!user) {
      return {
        success: false,
        message: "Unauthorized",
      };
    }

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return {
        success: false,
        message: "Invalid order ID",
      };
    }

    try {
      const order = this.orderService.find(orderId);

      if (!this.orderPolicy.can(user, "read", order)) {
        return {
          success: false,
          message: "Forbidden: You cannot watch this order",
        };
      }

      client.join(`order:${orderId}`);

      return {
        success: true,
        message: "Joined order room",
        orderId,
        status: order.status,
      };
    } catch {
      return {
        success: false,
        message: "Order not found",
      };
    }
  }

  @OnEvent("order.status.changed")
  @OnEvent("order.status.changed")
handleOrderStatusChanged(event: {
  orderId: number;
  from: string;
  to: string;
  customerId: string;
}) {
  this.server
    .to(`order:${event.orderId}`)
    .emit("order.status", {
      orderId: event.orderId,
      from: event.from,
      status: event.to,
      customerId: event.customerId,
      at: new Date().toISOString(),
    });
}
}
