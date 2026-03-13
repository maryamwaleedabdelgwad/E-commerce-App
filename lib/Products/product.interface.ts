import { Types } from 'mongoose';

export interface ProductInterface extends ICreateProduct {
  slug: string;
  createdBy: Types.ObjectId;
}

export interface ICreateProduct {
  name: string;
  price: number;
  quantity: number;
  description: string;
  productImages: string[];
  category: Types.ObjectId;
  stock: number;
}
