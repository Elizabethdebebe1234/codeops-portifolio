import { Injectable } from "@nestjs/common";

export interface Dish {
  id: number;
  restaurantId: number;
  name: string;
  priceSantim: number;
}

@Injectable()
export class DishesService {
  private readonly dishes: Dish[] = [
    {
      id: 1,
      restaurantId: 1,
      name: "Doro Wat",
      priceSantim: 12000,
    },
    {
      id: 2,
      restaurantId: 1,
      name: "Injera",
      priceSantim: 3000,
    },
    {
      id: 3,
      restaurantId: 1,
      name: "Tibs",
      priceSantim: 18000,
    },
    {
      id: 4,
      restaurantId: 3,
      name: "Shiro",
      priceSantim: 8000,
    },
    {
      id: 5,
      restaurantId: 3,
      name: "Injera",
      priceSantim: 2000,
    },
    {
  id: 6,
  restaurantId: 2,
  name: "Tibs",
  priceSantim: 18000,
},
  ];

  find(id: number): Dish | undefined {
    return this.dishes.find((dish) => dish.id === id);
  }
}