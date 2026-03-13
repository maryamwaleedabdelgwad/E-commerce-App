import type { ProductInterface } from 'lib/Products/product.interface';
import { Types } from 'mongoose';

export interface ICreateCart {
  items: ICreateCartItems[];
}

export interface ICartItems {
  product: Types.ObjectId;
  quantity: number;
}

export interface ICreateCartItems {
  product: Types.ObjectId;
  quantity: number;
}
