
import {
  ConflictException,
  Inject,
  Injectable,
  UnprocessableEntityException,
} from "@nestjs/common";

import type {
  Area,
  Order,
  OrderStatus,
  Page,
} from "./order.types";

import {
  InvalidTransitionError,
  OrderNotFoundError,
} from "./order.errors";

import type { OrderRepository } from "./order.repository";
import { ORDER_REPOSITORY } from "./order.tokens";
import { FindOrdersQuery } from "./dto/find-orders-query.dto";
import { CreateOrderDto } from "./dto/create-order.dto";

import { RestaurantsService } from "../restaurants/restaurants.service";
import { DishesService } from "../dishes/dishes.service";
import { PinoLogger } from "nestjs-pino";

import { NotificationsService } from "../notifications/notifications.service";
import { UsersService } from "../users/users.service";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { NotificationsQueueService } from '../notifications/notifications-queue.service';

// Allowed order status changes
const ALLOWED: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY", "CANCELLED"],
  READY: ["ON_THE_WAY", "CANCELLED"],
  ON_THE_WAY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

@Injectable()
export class OrderService {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly repository: OrderRepository,
    private readonly restaurantsService: RestaurantsService,
    private readonly dishesService: DishesService,
    private readonly logger: PinoLogger,
    private readonly usersService: UsersService,
    private readonly notificationsService: NotificationsService,
    private readonly eventEmitter: EventEmitter2,
    private readonly notificationsQueue: NotificationsQueueService,
  ) {}

  find(id: number): Order {
    const order = this.repository.byId(id);

    if (!order) {
      throw new OrderNotFoundError(id);
    }

    return order;
  }

  findAll(
    query: FindOrdersQuery = new FindOrdersQuery(),
    customerId?: string,
  ): Page<Order> {
    let orders = this.repository.all();

    if (customerId) {
      orders = orders.filter(
        (order) => order.customerId === customerId,
      );
    }

    const sortValue = query.sort ?? "id";
    const descending = sortValue.startsWith("-");
    const sortField = descending
      ? sortValue.slice(1)
      : sortValue;

    orders.sort((a, b) => {
      const first = a[sortField as keyof Order];
      const second = b[sortField as keyof Order];

      const comparison =
        typeof first === "number" && typeof second === "number"
          ? first - second
          : String(first).localeCompare(String(second));

      return descending ? -comparison : comparison;
    });

    const limit = query.limit ?? 10;
    const offset = query.offset ?? 0;

    const paginatedItems = orders.slice(
      offset,
      offset + limit,
    );

    const allowedFields = [
      "id",
      "name",
      "phone",
      "restaurantId",
      "area",
      "status",
      "lines",
      "totalSantim",
      "isScheduled",
      "scheduledFor",
    ];

    const selectedItems = query.fields
      ? paginatedItems.map((order) => {
          const result: Record<string, unknown> = {};

          const fields = query.fields!
            .split(",")
            .map((field) => field.trim());

          for (const field of fields) {
            if (allowedFields.includes(field)) {
              result[field] = order[field as keyof Order];
            }
          }

          return result;
        })
      : paginatedItems;

    return {
      items: selectedItems as Order[],
      total: orders.length,
      limit,
      offset,
    };
  }

  findPending(): Page<Order> {
    const orders = this.repository
      .all()
      .filter((order) => order.status === "PENDING");

    return {
      items: orders,
      total: orders.length,
      limit: orders.length,
      offset: 0,
    };
  }

  // Update order status and publish a real-time event
  updateStatus(id: number, status: OrderStatus): Order {
    const order = this.find(id);

    if (!ALLOWED[order.status].includes(status)) {
      throw new InvalidTransitionError(order.status, status);
    }

    const updatedOrder = this.repository.save({
      ...order,
      status,
    });

    // Notify WebSocket gateway and other event listeners
    this.eventEmitter.emit(
      "order.status.changed",
      updatedOrder,
    );

    return updatedOrder;
  }

  remove(id: number): void {
    this.find(id);
    this.repository.delete(id);
  }

  findByRestaurant(id: number): Page<Order> {
    const items = this.repository
      .all()
      .filter((order) => order.restaurantId === id);

    return {
      items,
      total: items.length,
      limit: 10,
      offset: 0,
    };
  }

  create(data: CreateOrderDto, customerId: string): Order {
    const restaurant = this.restaurantsService.find(
      data.restaurantId,
    );

    if (!restaurant.isOpen) {
      throw new ConflictException(
        `Restaurant ${restaurant.name} is currently closed.`,
      );
    }

    const orderLines = data.lines.map((line) => {
      const dish = this.dishesService.find(line.dishId);

      if (!dish) {
        throw new UnprocessableEntityException(
          `Dish ${line.dishId} does not exist.`,
        );
      }

      if (dish.restaurantId !== restaurant.id) {
        throw new UnprocessableEntityException(
          `Dish ${dish.name} does not belong to ${restaurant.name}.`,
        );
      }

      return {
        dishId: dish.id,
        name: dish.name,
        quantity: line.quantity,
        priceSantim: dish.priceSantim,
      };
    });

    const totalSantim = orderLines.reduce(
      (total, line) =>
        total + line.priceSantim * line.quantity,
      0,
    );

    const orders = this.repository.all();

    const newId =
      orders.length === 0
        ? 1
        : Math.max(...orders.map((order) => order.id)) + 1;

    const newOrder: Order = {
      id: newId,
      customerId,
      name: data.customer,
      phone: data.phone,
      restaurantId: restaurant.id,
      area: data.area,
      status: "PENDING",
      lines: orderLines,
      totalSantim,
      isScheduled: data.isScheduled,
      ...(data.scheduledFor
        ? { scheduledFor: data.scheduledFor }
        : {}),
    };

    const savedOrder = this.repository.save(newOrder);

    this.logger.info(
      {
        orderId: savedOrder.id,
        restaurantId: savedOrder.restaurantId,
      },
      "New order created successfully",
    );

    // Send email in the background.
    // Email failure must never fail order creation.
    void this.usersService
      .findById(customerId)
      .then((user) => {
        if (!user) {
          this.logger.warn(
            { orderId: savedOrder.id, customerId },
            "Customer not found; confirmation email skipped",
          );
          return;
        }

        return this.notificationsService.sendOrderConfirmation({
          ...savedOrder,
          customerEmail: user.email,
        });
      })
      .catch((error) => {
        this.logger.error(
          { orderId: savedOrder.id, error },
          "Order confirmation email failed",
        );
      });

    return savedOrder;
  }

  feesByArea(): Record<Area, number> {
    return {
      Bole: 4000,
      Kazanchis: 6000,
      Piassa: 6000,
      Megenagna: 6000,
    };
  }

  summarise<K extends keyof Order>(key: K): Order[K][] {
    return this.repository.all().map((order) => order[key]);
  }
}
