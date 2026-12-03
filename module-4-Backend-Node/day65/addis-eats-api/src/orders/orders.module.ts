
import { Module } from "@nestjs/common";
import { OrdersController } from "./orders.controller";
import { RestaurantOrdersController } from "../restaurants/restaurant-orders.controller";
import { OrderService } from "./orders.service";
import { ORDER_REPOSITORY } from "./order.tokens";
import { InMemoryOrderRepository } from "./order.repository";
import { seedOrders } from "../seed-orders";
import { RestaurantsModule } from "../restaurants/restaurants.module";
import { DishesModule } from "../dishes/dishes.module";
import { UsersModule } from "../users/users.module";
import { NotificationsModule } from "../notifications/notifications.module";
import { OrderPolicy } from "./order-policy";
import { OrderPolicyGuard } from "./order-policy.guard";

@Module({
  imports: [
    RestaurantsModule,
    DishesModule,
    UsersModule,
    NotificationsModule,
  ],
  controllers: [
    OrdersController,
    RestaurantOrdersController,
  ],
  providers: [
    OrderService,
    OrderPolicy,
    OrderPolicyGuard,
    {
      provide: ORDER_REPOSITORY,
      useFactory: () => new InMemoryOrderRepository(seedOrders),
    },
  ],
  exports: [OrderService],
})
export class OrdersModule {}
