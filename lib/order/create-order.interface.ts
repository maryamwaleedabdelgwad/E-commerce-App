import { Types } from 'mongoose';

export enum OrderStatus {
  PENDING = 'PENDING',
  READY = 'READY',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}
export enum PaymentMethod {
  COD = 'cod',
  CASH = 'cash',
  CARD = 'card',
  PAYPAL = 'paypal',
}
export interface ICreateOrderItems {
  title: string;
  quantity: number;
  price: number;
}
export interface ICreateOrder {
  cart: Types.ObjectId;
  address: string;
  paymentMethod: PaymentMethod;
}
