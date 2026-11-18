import {
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { Area, Order, OrderStatus, Page } from "./order.types";
import { OrderNotFoundError } from "./order.errors";
import type { OrderRepository } from "./order.repository";
import { ORDER_REPOSITORY } from "./order.tokens";
import type { FindOrdersQuery } from "./dto/find-orders-query.dto";

@Injectable()
export class OrderService {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly repository: OrderRepository
  ) {}

  find(id: number): Order {
    const order = this.repository.byId(id);
    if (!order) throw new OrderNotFoundError(id);
    return order;
  }

  findAll(query: FindOrdersQuery): Page<Order> {
    let orders = this.repository.all();

    if (query.status) {
      orders = orders.filter((o) => o.status === query.status);
    }

    if (query.area) {
      orders = orders.filter((o) => o.area === query.area);
    }

    orders.sort((a, b) =>
      query.sort === "desc" ? b.id - a.id : a.id - b.id
    );

    const total = orders.length;

    return {
      items: orders.slice(query.offset, query.offset + query.limit),
      total,
      limit: query.limit,
      offset: query.offset,
    };
  }

  findPending(): Order[] {
    return this.repository.all().filter((o) => o.status === "PENDING");
  }

  updateStatus(id: number, status: OrderStatus): Order {
    const order = this.find(id);
    return this.repository.save({ ...order, status });
  }

  remove(id: number): void {
    this.find(id);
    this.repository.delete(id);
  }

  findByRestaurant(id: number): Page<Order> {
    return {
      items: [],
      total: 0,
      limit: 10,
      offset: 0,
    };
  }

  create(data: Pick<Order, "name" | "area" | "dishes">): Order {
    const orders = this.repository.all();
    const newId = orders.length === 0
      ? 1
      : Math.max(...orders.map((o) => o.id)) + 1;

    const totalSantim = data.dishes.reduce(
      (total, dish) => total + dish.priceSantim,
      0
    );

    return this.repository.save({
      id: newId,
      name: data.name,
      area: data.area,
      status: "PENDING",
      dishes: data.dishes,
      totalSantim,
    });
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