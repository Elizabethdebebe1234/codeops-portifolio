
import {
  Module,
  NestModule,
  MiddlewareConsumer,
} from "@nestjs/common";

import { APP_GUARD, APP_INTERCEPTOR } from "@nestjs/core";
import { ConfigModule } from "@nestjs/config";
import { LoggerModule } from "nestjs-pino";
import { randomUUID } from "crypto";
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { createObserveModule } from "@nestjs/observe";
import { BullModule } from "@nestjs/bullmq";
import { ScheduleModule } from "@nestjs/schedule";

import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { OrdersModule } from "./orders/orders.module";
import { RestaurantsModule } from "./restaurants/restaurants.module";
import { RequestIdMiddleware } from "./common/middleware/request-id.middleware";
import { RolesGuard } from "./common/guards/roles.guard";
import { LoggingInterceptor } from "./common/interceptors/logging.interceptor";
import { TimeoutInterceptor } from "./common/interceptors/timeout.interceptor";
import { UsersModule } from "./users/users.module";
import { AuthModule } from "./auth/auth.module";
import { JwtAuthGuard } from "./auth/jwt-auth.guard";
import { StorageModule } from "./storage/storage.module";
import { UploadsModule } from "./uploads/uploads.module";
import { NotificationsModule } from "./notifications/notifications.module";
import { AiModule } from "./common/ai/ai.module";
import { SupportModule } from "./support/support.module";
import { MaintenanceModule } from "./maintenance/maintenance.module";

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    BullModule.forRoot({
      connection: {
        url: process.env.REDIS_URL || "redis://localhost:6379",
      },
    }),

    ScheduleModule.forRoot(),

    ThrottlerModule.forRoot([
      { name: "default", ttl: 60000, limit: 300 },
    ]),

    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL ?? "info",
        genReqId: (req) => {
          const incomingId = req.headers["x-request-id"];
          return typeof incomingId === "string" && incomingId.trim()
            ? incomingId.trim()
            : randomUUID();
        },
        redact: {
          paths: [
            "req.headers.authorization",
            "req.headers['x-api-key']",
            "req.body.phone",
            "phone",
            "*.phone",
            "*.*.phone",
            "*.*.*.phone",
          ],
          censor: "[REDACTED]",
        },
        transport:
          process.env.NODE_ENV === "development"
            ? {
                target: "pino-pretty",
                options: { colorize: true, singleLine: true },
              }
            : undefined,
      },
    }),

    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? "YOUR_APP_KEY",
      appSecret: process.env.OBSERVE_APP_SECRET ?? "YOUR_APP_SECRET",
      serviceId: "addis-eats-api",
    }),

    OrdersModule,
    RestaurantsModule,
    UsersModule,
    AuthModule,
    StorageModule,
    AiModule,
    UploadsModule,
    SupportModule,
    NotificationsModule,
    MaintenanceModule,
  ],

  controllers: [AppController],

  providers: [
    AppService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    { provide: APP_INTERCEPTOR, useClass: TimeoutInterceptor },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes("{*path}");
  }
}
