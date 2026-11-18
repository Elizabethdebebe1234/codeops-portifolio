import { CreateOrderDto } from "./dto/create-order.dto";
import { OrderService } from "./orders.service";
export declare class OrdersController {
    private readonly orderService;
    constructor(orderService: OrderService);
    findAll(): import("./order.types").Order[];
    findOne(id: number): import("./order.types").Order;
    create(dto: CreateOrderDto): import("./order.types").Order;
}
