import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { Coupon } from 'src/DB/Models/coupon.model';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { REQUEST } from '@nestjs/core';
import type { AppRequest } from 'lib/Request/request.interface';
import Cart, { HCartDocument } from 'src/DB/Models/cart.model';

@Injectable()
export class CouponService {
  constructor(
    @InjectModel(Coupon.name) private couponModel: Model<Coupon>,
    @InjectModel(Cart.name) private cartModel: Model<HCartDocument>,
    @Inject(REQUEST) private readonly req: AppRequest,
  ) {}
  async create(createCouponDto: CreateCouponDto) {
    const coupon = await this.couponModel.findOne({
      code: createCouponDto.code,
    });
    if (coupon) throw new ConflictException('Coupon Already Exists');
    const newCoupon = await this.couponModel.create(createCouponDto);
    return { message: 'Coupon Created Successfully', data: newCoupon };
  }

  async findOne(code: string) {
    const coupon = await this.couponModel.findOne({ code: code });
    if (!coupon) throw new NotFoundException('Coupon Not Found');
    return { message: 'Coupon Fetched Successfully', data: coupon };
  }

  async applyCoupon(couponCode: string) {
    const cart = await this.cartModel.findOne({ userId: this.req.user._id });
    if (!cart || !cart.items.length)
      throw new NotFoundException('Cart Not Found');
    const coupon = await this.couponModel.findOne({
      code: couponCode,
      isActive: true,
    });
    if (!coupon) throw new NotFoundException('Coupon Not Found or De-active');
    const currentDate = new Date();
    if (coupon.expiresAt < currentDate)
      throw new BadRequestException('Coupon Expired');
    const discountAmount = (cart.subTotal * coupon.discountPercentage) / 100;
    cart.totalPrice = cart.subTotal - discountAmount;
    await cart.save();
    return { message: 'Coupon Applied Succesfully', cart: cart };
  }
  async deactivate(id: string) {
    const coupon = await this.couponModel.findById(id);

    if (!coupon) throw new NotFoundException('Coupon Not Found');

    if (!coupon.isActive)
      throw new ConflictException('Coupon Already Deactivated');

    coupon.isActive = false;

    await coupon.save();

    return {
      message: 'Coupon Deactivated Successfully',
      data: coupon,
    };
  }
}
