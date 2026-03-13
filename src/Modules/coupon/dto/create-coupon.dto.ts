import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsUppercase,
  MinLength,
} from 'class-validator';
import { ICreateCoupon } from 'lib/coupon/create-coupon.interface';

export class CreateCouponDto implements ICreateCoupon {
  @IsNotEmpty()
  @MinLength(3)
  @IsUppercase()
  code: string;
  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  discountPercentage: number;
  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  isActive: boolean;
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  expiresAt: Date;
}
