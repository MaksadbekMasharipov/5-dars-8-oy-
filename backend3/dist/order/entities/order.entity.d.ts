export declare enum OrderStatus {
    PENDING = "pending",
    CONFIRMED = "confirmed",
    CANCELLED = "cancelled"
}
export declare class Order {
    id: number;
    userId: string;
    productId: number;
    quantity: number;
    totalPrice: number;
    status: OrderStatus;
    createdAt: Date;
}
