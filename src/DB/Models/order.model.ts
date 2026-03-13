import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';
import User from './user.model';
import { IOrder } from 'lib/order/order.interface';
import {
  ICreateOrderItems,
  OrderStatus,
  PaymentMethod,
} from 'lib/order/create-order.interface';
import Cart from './cart.model';

@Schema({ _id: false })
export class OrderItem {
  @Prop({ type: String, required: true })
  title: string;

  @Prop({ type: Number, required: true })
  quantity: number;

  @Prop({ type: Number, required: true })
  price: number;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  })
  product: Types.ObjectId;
}
@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class Order implements IOrder {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: User.name,
    required: true,
  })
  userId: Types.ObjectId;
  @Prop({
    type: [OrderItem],
    required: true,
  })
  items: OrderItem[];
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: Cart.name,
    required: true,
  })
  cart: Types.ObjectId;
  @Prop({
    type: String,
    enum: OrderStatus,
    required: true,
    default: function (this: Order) {
      return this.paymentMethod === PaymentMethod.COD
        ? OrderStatus.READY
        : OrderStatus.PENDING;
    },
  })
  orderStatus: OrderStatus;
  @Prop({
    type: String,
    required: true,
  })
  address: string;
  @Prop({
    type: String,
    enum: PaymentMethod,
    required: true,
  })
  paymentMethod: PaymentMethod;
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
  @Prop({
    type: Number,
    default: 0,
  })
  discount: number;
  @Prop({
    type: String,
  })
  intentId: string;
  @Prop({
    type: String,
  })
  refundId: string;
  @Prop({
    type: Date,
  })
  refundAt: Date;
}

export const orderSchema = SchemaFactory.createForClass(Order);
export type HOrderDocument = HydratedDocument<Order>;
export const OrderModel = MongooseModule.forFeature([
  {
    name: Order.name,
    schema: orderSchema,
  },
]);
