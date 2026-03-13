import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { ICoupon } from 'lib/coupon/coupon.interface';
import { boolean } from 'zod';

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class Coupon implements ICoupon {
  @Prop({
    type: String,
    minLength: 3,
    uppercase: true,
    unique: true,
    required: true,
  })
  code: string;
  @Prop({
    type: Number,
    required: true,
  })
  discountPercentage: number;
  @Prop({
    type: boolean,
    default: true,
  })
  isActive: boolean;
  @Prop({
    type: Date,
    required: true,
  })
  expiresAt: Date;
}

export const couponSchema = SchemaFactory.createForClass(Coupon);
export type HCouponDocument = HydratedDocument<Coupon>;
export const CouponModel = MongooseModule.forFeature([
  {
    name: Coupon.name,
    schema: couponSchema,
  },
]);
