import { Module } from '@nestjs/common';
import { CouponService } from './coupon.service';
import { CouponController } from './coupon.controller';
import { CartModule } from '../cart/cart.module';
import { MongooseModule } from '@nestjs/mongoose';
import Cart, { cartSchema } from 'src/DB/Models/cart.model';
import Product, { productSchema } from 'src/DB/Models/product.model';
import { Coupon, couponSchema } from 'src/DB/Models/coupon.model';
import { JwtService } from '@nestjs/jwt';
import User, { userSchema } from 'src/DB/Models/user.model';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Coupon.name, schema: couponSchema },
      { name: Cart.name, schema: cartSchema },
      { name: User.name, schema: userSchema },
    ]),
  ],
  controllers: [CouponController],
  providers: [CouponService, JwtService],
})
export class CouponModule {}
