import { Types } from 'mongoose';
import { ICartItems, ICreateCart } from './create-cart.interface';

export interface ICart extends Omit<ICreateCart, 'items'> {
  userId: Types.ObjectId;
  subTotal: number;
  totalPrice: number;
  items: ICartItems[];
}
