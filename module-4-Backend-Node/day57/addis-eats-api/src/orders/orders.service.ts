
import {
  Inject,
  Injectable,
} from "@nestjs/common";

import type {
  Area,
  Order,
  OrderStatus,
  Page,
} from "./order.types";

import { OrderNotFoundError } from "./order.errors";
import type { OrderRepository } from "./order.repository";
import { ORDER_REPOSITORY } from "./order.tokens";
import { FindOrdersQuery } from "./dto/find-orders-query.dto";

@Injectable()
export class OrderService {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly repository: OrderRepository,
  ) {}

  find(id: number): Order {
    const order = this.repository.byId(id);

    if (!order) {
      throw new OrderNotFoundError(id);
    }

    return order;
  }

  findAll(query: FindOrdersQuery = new FindOrdersQuery()): Page<Order> {
    let orders = this.repository.all();

    // 1. Filter by status
    if (query.status) {
      orders = orders.filter(
        (order) => order.status === query.status,
      );
    }

    // 2. Filter by area
    if (query.area) {
      orders = orders.filter(
        (order) => order.area === query.area,
      );
    }

    // 3. Sort orders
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

    // 4. Pagination
    const limit = query.limit ?? 10;
    const offset = query.offset ?? 0;

    const paginatedItems = orders.slice(
      offset,
      offset + limit,
    );

    // 5. Select specific fields
    const allowedFields = [
      "id",
      "name",
      "area",
      "status",
      "dishes",
      "totalSantim",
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

  updateStatus(id: number, status: OrderStatus): Order {
    const order = this.find(id);

    return this.repository.save({
      ...order,
      status,
    });
  }

  remove(id: number): void {
    this.repository.delete(id);
  }

  findByRestaurant(id: number): Page<Order> {
    const items: Order[] = [];

    return {
      items,
      total: items.length,
      limit: 10,
      offset: 0,
    };
  }

  create(
    data: Pick<Order, "name" | "area" | "dishes">,
  ): Order {
    const orders = this.repository.all();

    const newId =
      orders.length === 0
        ? 1
        : Math.max(...orders.map((order) => order.id)) + 1;

    const totalSantim = data.dishes.reduce(
      (total, dish) => total + dish.priceSantim,
      0,
    );

    const newOrder: Order = {
      id: newId,
      name: data.name,
      area: data.area,
      status: "PENDING",
      dishes: data.dishes,
      totalSantim,
    };

    return this.repository.save(newOrder);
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
