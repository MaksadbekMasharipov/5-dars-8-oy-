"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderService = void 0;
const axios_1 = require("@nestjs/axios");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const rxjs_1 = require("rxjs");
const typeorm_2 = require("typeorm");
const order_entity_1 = require("./entities/order.entity");
let OrderService = class OrderService {
    orderRepository;
    httpService;
    productServiceUrl;
    userServiceUrl;
    constructor(orderRepository, httpService, config) {
        this.orderRepository = orderRepository;
        this.httpService = httpService;
        this.productServiceUrl = config.get('PRODUCT_SERVICE_URL', 'http://localhost:3001');
        this.userServiceUrl = config.get('USER_SERVICE_URL', 'http://localhost:3002');
    }
    async fetchProduct(productId) {
        try {
            const { data } = await (0, rxjs_1.firstValueFrom)(this.httpService.get(`${this.productServiceUrl}/products/${productId}`));
            return data;
        }
        catch {
            throw new common_1.NotFoundException(`Product #${productId} not found`);
        }
    }
    async fetchUser(userId) {
        try {
            const { data } = await (0, rxjs_1.firstValueFrom)(this.httpService.get(`${this.userServiceUrl}/users/${userId}`));
            return data;
        }
        catch {
            throw new common_1.NotFoundException(`User #${userId} not found`);
        }
    }
    async create(createOrderDto) {
        const { userId, productId, quantity } = createOrderDto;
        if (quantity < 1) {
            throw new common_1.BadRequestException('Quantity must be at least 1');
        }
        await this.fetchUser(userId);
        const product = await this.fetchProduct(productId);
        if (product.stock < quantity) {
            throw new common_1.BadRequestException(`Insufficient stock. Available: ${product.stock}`);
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
    async findOne(id) {
        const order = await this.orderRepository.findOne({ where: { id } });
        if (!order) {
            throw new common_1.NotFoundException(`Order #${id} not found`);
        }
        return order;
    }
    async update(id, updateOrderDto) {
        const order = await this.findOne(id);
        Object.assign(order, updateOrderDto);
        if (updateOrderDto.quantity) {
            const product = await this.fetchProduct(order.productId);
            order.totalPrice = Number(product.price) * updateOrderDto.quantity;
        }
        return this.orderRepository.save(order);
    }
    async remove(id) {
        const order = await this.findOne(id);
        await this.orderRepository.remove(order);
        return { deleted: true, id };
    }
};
exports.OrderService = OrderService;
exports.OrderService = OrderService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        axios_1.HttpService,
        config_1.ConfigService])
], OrderService);
//# sourceMappingURL=order.service.js.map