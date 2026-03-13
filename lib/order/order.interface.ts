import { Types } from 'mongoose';
import { ICreateOrder, OrderStatus } from './create-order.interface';

export interface IOrder extends ICreateOrder {
  userId: Types.ObjectId;
  subTotal: number;
  totalPrice: number;
  orderStatus: OrderStatus;
}
export const TAX = 0.14;
