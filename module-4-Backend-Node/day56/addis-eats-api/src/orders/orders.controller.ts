import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from "@nestjs/common";

import { OrderNotFoundError } from "./order.errors";
import { CreateOrderDto } from "./dto/create-order.dto";
import { FindOrdersQuery } from "./dto/find-orders-query.dto";
import { UpdateStatusDto } from "./dto/update-status.dto";
import { OrderService } from "./orders.service";
import { RestaurantsService } from "../restaurants/restaurants.service";

@Controller("orders")
export class OrdersController {
  constructor(
    private readonly orderService: OrderService,
    private readonly restaurantsService: RestaurantsService,
  ) {}

  @Get()
  findAll(@Query() query: FindOrdersQuery) {
    return this.orderService.findAll(query);
  }

  // Static route MUST be above :id
  @Get("pending")
  findPending() {
    return this.orderService.findPending();
  }

  @Patch(":id/status")
  updateStatus(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateStatusDto,
  ) {
    try {
      return this.orderService.updateStatus(id, dto.status);
    } catch (error) {
      if (error instanceof OrderNotFoundError) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param("id", ParseIntPipe) id: number) {
    try {
      this.orderService.remove(id);
    } catch (error) {
      if (error instanceof OrderNotFoundError) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }

  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    try {
      return this.orderService.find(id);
    } catch (error) {
      if (error instanceof OrderNotFoundError) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }

  @Post()
  create(@Body() dto: CreateOrderDto) {
    return this.orderService.create({
      name: dto.customer,
      area: dto.area,
      dishes: dto.dishes,
    });
  }
}