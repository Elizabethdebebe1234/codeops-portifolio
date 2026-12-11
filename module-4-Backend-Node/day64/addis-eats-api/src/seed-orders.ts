
import type { Order } from "./orders/order.types";

export const seedOrders: Order[] = [
  {
    id: 1,
    customerId: "customer-1",
    courierId: "courier-1",
    name: "Abebe",
    phone: "0912345678",
    restaurantId: 1,
    area: "Bole",
    status: "PENDING",
    lines: [
      {
        dishId: 1,
        name: "Doro Wat",
        quantity: 1,
        priceSantim: 12000,
      },
      {
        dishId: 2,
        name: "Injera",
        quantity: 1,
        priceSantim: 3000,
      },
    ],
    totalSantim: 15000,
    isScheduled: false,
  },
  {
    id: 2,
    customerId: "customer-2",
    courierId: "courier-1",
    name: "Sara",
    phone: "0912345679",
    restaurantId: 2,
    area: "Kazanchis",
    status: "PREPARING",
    lines: [
      {
        dishId: 6,
        name: "Tibs",
        quantity: 1,
        priceSantim: 18000,
      },
    ],
    totalSantim: 18000,
    isScheduled: false,
  },
  {
    id: 3,
    customerId: "customer-1",
    courierId: "courier-1",
    name: "Dawit",
    phone: "0912345680",
    restaurantId: 3,
    area: "Piassa",
    status: "READY",
    lines: [
      {
        dishId: 4,
        name: "Shiro",
        quantity: 1,
        priceSantim: 8000,
      },
      {
        dishId: 5,
        name: "Injera",
        quantity: 1,
        priceSantim: 2000,
      },
    ],
    totalSantim: 10000,
    isScheduled: false,
  },
];
