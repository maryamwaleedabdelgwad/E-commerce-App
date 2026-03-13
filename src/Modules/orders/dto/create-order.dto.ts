import { Type } from 'class-transformer';
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsString,
} from 'class-validator';
import {
  ICreateOrder,
  ICreateOrderItems,
  PaymentMethod,
} from 'lib/order/create-order.interface';
import { Types } from 'mongoose';

export class CreateOrderDto implements ICreateOrder {
  @IsMongoId()
  @IsNotEmpty()
  @Type(() => Types.ObjectId)
  cart: Types.ObjectId;
  @IsString()
  @IsNotEmpty()
  address: string;
  @IsNotEmpty()
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;
}

export class CreateOrderItemDto implements ICreateOrderItems {
  @IsString()
  @IsNotEmpty()
  title: string;
  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  quantity: number;
  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  price: number;
  @IsMongoId()
  @IsNotEmpty()
  @Type(() => Types.ObjectId)
  product: Types.ObjectId;
}
