import { HttpService } from '@nestjs/axios';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { firstValueFrom } from 'rxjs';
import { Repository } from 'typeorm';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { Order } from './entities/order.entity';

interface ProductResponse {
  id: number;
  name: string;
  price: number;
  stock: number;
}

@Injectable()
export class OrderService {
  private readonly productServiceUrl: string;
  private readonly userServiceUrl: string;

  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    private readonly httpService: HttpService,
    config: ConfigService,
  ) {
    this.productServiceUrl = config.get(
      'PRODUCT_SERVICE_URL',
      'http://localhost:3001',
    );
    this.userServiceUrl = config.get(
      'USER_SERVICE_URL',
      'http://localhost:3002',
    );
  }

  private async fetchProduct(productId: number): Promise<ProductResponse> {
    try {
      const { data } = await firstValueFrom(
        this.httpService.get<ProductResponse>(
          `${this.productServiceUrl}/products/${productId}`,
        ),
      );
      return data;
    } catch {
      throw new NotFoundException(`Product #${productId} not found`);
    }
  }

  private async fetchUser(userId: string) {
    try {
      const { data } = await firstValueFrom(
        this.httpService.get(`${this.userServiceUrl}/users/${userId}`),
      );
      return data;
    } catch {
      throw new NotFoundException(`User #${userId} not found`);
    }
  }

  async create(createOrderDto: CreateOrderDto) {
    const { userId, productId, quantity } = createOrderDto;

    if (quantity < 1) {
      throw new BadRequestException('Quantity must be at least 1');
    }

    await this.fetchUser(userId);
    const product = await this.fetchProduct(productId);

    if (product.stock < quantity) {
      throw new BadRequestException(
        `Insufficient stock. Available: ${product.stock}`,
      );
    }

    const order = this.orderRepository.create({
      userId,
      productId,
      quantity,
      totalPrice: Number(product.price) * quantity,
    });

    return this.orderRepository.save(order);
  }

  findAll() {
    return this.orderRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: number) {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) {
      throw new NotFoundException(`Order #${id} not found`);
    }
    return order;
  }

  async update(id: number, updateOrderDto: UpdateOrderDto) {
    const order = await this.findOne(id);
    Object.assign(order, updateOrderDto);

    if (updateOrderDto.quantity) {
      const product = await this.fetchProduct(order.productId);
      order.totalPrice = Number(product.price) * updateOrderDto.quantity;
    }

    return this.orderRepository.save(order);
  }

  async remove(id: number) {
    const order = await this.findOne(id);
    await this.orderRepository.remove(order);
    return { deleted: true, id };
  }
}
