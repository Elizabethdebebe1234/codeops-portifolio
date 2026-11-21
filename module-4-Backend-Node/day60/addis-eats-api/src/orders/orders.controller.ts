import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Res,
} from "@nestjs/common";

import type { Response } from "express";

import { CreateOrderDto } from "./dto/create-order.dto";
import { FindOrdersQuery } from "./dto/find-orders-query.dto";
import { UpdateStatusDto } from "./dto/update-status.dto";
import { OrderService } from "./orders.service";
import { UseGuards } from "@nestjs/common";
import { ApiKeyGuard } from "../common/guards/api-key.guard";

@Controller("orders")
export class OrdersController {
  constructor(
    private readonly orderService: OrderService,
  ) {}

  @Get()
  findAll(@Query() query: FindOrdersQuery) {
    return this.orderService.findAll(query);
  }

  @Patch(":id/status")
  updateStatus(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateStatusDto,
  ) {
    return this.orderService.updateStatus(id, dto.status);
  }

  @Delete(":id")
  @UseGuards(ApiKeyGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param("id", ParseIntPipe) id: number) {
    this.orderService.remove(id);
  }

  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.orderService.find(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() dto: CreateOrderDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const order = this.orderService.create(dto);

    response.setHeader(
      "Location",
      `/api/v1/orders/${order.id}`,
    );

    return order;
  }
}