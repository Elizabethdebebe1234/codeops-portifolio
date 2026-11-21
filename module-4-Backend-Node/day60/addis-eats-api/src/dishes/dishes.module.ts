import { Module } from "@nestjs/common";
import { DishesService } from "./dishes.service";

@Module({
  providers: [DishesService],
  exports: [DishesService],
})
export class DishesModule {}