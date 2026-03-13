import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  ValidationPipe,
  UseGuards,
  Patch,
} from '@nestjs/common';
import { CouponService } from './coupon.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { AuthGuard } from 'src/Common/Guard/auth.guard';

@Controller('/api/coupon')
export class CouponController {
  constructor(private readonly couponService: CouponService) {}

  @Post('create-coupon')
  @UseGuards(AuthGuard)
  create(@Body(new ValidationPipe()) createCouponDto: CreateCouponDto) {
    return this.couponService.create(createCouponDto);
  }

  @Get(':code')
  @UseGuards(AuthGuard)
  findOne(@Param('code') code: string) {
    return this.couponService.findOne(code);
  }

  @Post(':code')
  @UseGuards(AuthGuard)
  applyCoupon(@Param('code') code: string) {
    return this.couponService.applyCoupon(code);
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  deactivate(@Param('id') id: string) {
    return this.couponService.deactivate(id);
  }
}
