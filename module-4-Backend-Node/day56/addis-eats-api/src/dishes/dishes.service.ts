import type { DishRepository } from "./dish.repository";
import type { RestaurantRepository } from "../restaurants/restaurant.repository";
import type { Dish } from "./dish.types";
import type { CreateDishDto } from "./dto/create-dish.dto";
export declare class DishService {
    private readonly dishRepository;
    private readonly restaurantRepository;
    constructor(dishRepository: DishRepository, restaurantRepository: RestaurantRepository);
    findAll(restaurantId?: number): Dish[];
    find(id: number): Dish;
    create(data: CreateDishDto): Dish;
}
