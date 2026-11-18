import { Module } from "@nestjs/common";

import { OrdersController } from "./orders.controller";
import { RestaurantOrdersController } from "../restaurants/restaurant-orders.controller";
import { OrderService } from "./orders.service";
import { ORDER_REPOSITORY } from "./order.tokens";
import { InMemoryOrderRepository } from "./order.repository";
import { seedOrders } from "../seed-orders";
import { RestaurantsModule } from "../restaurants/restaurants.module";
import { DishesModule } from "../dishes/dishes.module";

@Module({
  imports: [
    RestaurantsModule,
    DishesModule,
  ],
  controllers: [
    OrdersController,
    RestaurantOrdersController,
  ],
  providers: [
    OrderService,
    {
      provide: ORDER_REPOSITORY,
      useFactory: () => new InMemoryOrderRepository(seedOrders),
    },
  ],
  exports: [OrderService],
})
export class OrdersModule {}