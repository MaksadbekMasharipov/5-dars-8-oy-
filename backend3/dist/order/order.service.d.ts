import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { Order } from './entities/order.entity';
export declare class OrderService {
    private readonly orderRepository;
    private readonly httpService;
    private readonly productServiceUrl;
    private readonly userServiceUrl;
    constructor(orderRepository: Repository<Order>, httpService: HttpService, config: ConfigService);
    private fetchProduct;
    private fetchUser;
    create(createOrderDto: CreateOrderDto): Promise<Order>;
    findAll(): Promise<Order[]>;
    findOne(id: number): Promise<Order>;
    update(id: number, updateOrderDto: UpdateOrderDto): Promise<Order>;
    remove(id: number): Promise<{
        deleted: boolean;
        id: number;
    }>;
}
