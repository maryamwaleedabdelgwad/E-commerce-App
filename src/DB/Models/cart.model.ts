import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';
import User from './user.model';
import { ICart } from 'lib/Cart/cart.interface';
import { ICartItems } from 'lib/Cart/create-cart.interface';
import Product from './product.model';
import type { ProductInterface } from 'lib/Products/product.interface';

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class CartItems implements ICartItems {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: Product.name,
    required: true,
  })
  product: Types.ObjectId;
  @Prop({
    type: Number,
    required: true,
  })
  quantity: number;
  @Prop({
    type: Number,
    required: true,
  })
  price: number;
}
export const CartItemsSchema = SchemaFactory.createForClass(CartItems);
@Schema({
  timestamps: true,
})
export default class Cart implements ICart {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: User.name,
    required: true,
    unique: true,
  })
  userId: Types.ObjectId;
  @Prop({
    type: Number,
    required: true,
  })
  subTotal: number;
  @Prop({
    type: Number,
    required: true,
  })
  totalPrice: number;
  @Prop([
    {
      type: CartItemsSchema,
      required: true,
    },
  ])
  items: CartItems[];
}
export const cartSchema = SchemaFactory.createForClass(Cart);
export type HCartDocument = HydratedDocument<Cart>;
export const CartModel = MongooseModule.forFeature([
  {
    name: Cart.name,
    schema: cartSchema,
  },
]);
