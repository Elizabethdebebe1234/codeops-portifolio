
import { Injectable, NotFoundException } from "@nestjs/common";

@Injectable()
export class RestaurantsService {
  private readonly restaurants = [
    { id: 1, name: "Addis Restaurant", isOpen:true },
    { id: 2, name: "Bole Restaurant" ,isOpen:false},
    { id: 3, name: "Piassa Restaurant" ,isOpen:true },
  ];

  find(id: number) {
    const restaurant = this.restaurants.find((item) => item.id === id);

    if (!restaurant) {
      throw new NotFoundException(`Restaurant ${id} not found`);
    }

    return restaurant;
  }

 findAll(isOpen?: string) {
  if (isOpen === "true") {
    return this.restaurants.filter((restaurant) => restaurant.isOpen);
  }

  if (isOpen === "false") {
    return this.restaurants.filter((restaurant) => !restaurant.isOpen);
  }

  return this.restaurants;
}

  findOpen() {
  return this.restaurants.filter((restaurant) => restaurant.isOpen);
}
}
