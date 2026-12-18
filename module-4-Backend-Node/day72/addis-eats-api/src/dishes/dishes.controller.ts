
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from "@nestjs/common";

import { DishesService } from "./dishes.service";
import { CreateDishDto } from "./dto/create-dish.dto";
import { Public } from "../common/decorators/public.decorator";
import { Roles } from "../common/decorators/roles.decorator";


@Controller("dishes")
export class DishesController {
  constructor(private readonly dishesService: DishesService) {}

  @Public()
  @Get()
  findAll(@Query("restaurantId") restaurantId?: string) {
    if (restaurantId === undefined) {
      return this.dishesService.findAll();
    }

    const id = Number(restaurantId);

    if (!Number.isInteger(id) || id < 1) {
      throw new BadRequestException("Invalid restaurantId");
    }

    return this.dishesService.findAll(id);
  }

  @Public()
  @Get(":id")
  find(@Param("id", ParseIntPipe) id: number) {
    return this.dishesService.find(id);
  }
  

@Roles("restaurant", "staff")
@CheckPolicy("manage")
@Patch(":id")
async update(
  @CurrentDish() dish: Dish,
  @Body() dto: UpdateDishDto,
): Promise<DishDto> {
  return this.dishes.update(dish, dto);
}

  @Post()
  create(@Body() dto: CreateDishDto) {
    return this.dishesService.create(dto);
  }
}
