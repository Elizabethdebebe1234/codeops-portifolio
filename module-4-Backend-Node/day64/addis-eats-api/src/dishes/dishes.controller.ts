import { DishesService } from "./dishes.service";
import { CreateDishDto } from "./dto/create-dish.dto";
export declare class DishesController {
    private readonly dishesService;
    constructor(dishesService: DishesService);
    findAll(restaurantId?: string): import("./dish.types").Dish[];
    find(id: number): import("./dish.types").Dish;
    create(dto: CreateDishDto): import("./dish.types").Dish;
}
