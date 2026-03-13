import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Types } from 'mongoose';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(20)
  name: string;
  @IsString()
  @IsOptional()
  @MinLength(3)
  @MaxLength(5000)
  description?: string;
  @IsMongoId()
  @IsNotEmpty()
  createdBy: Types.ObjectId;
  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  price: number;
  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  quantity: number;
  @IsMongoId()
  @IsNotEmpty()
  @Type(() => Types.ObjectId)
  category: Types.ObjectId;
  @IsString({ each: true })
  @IsArray()
  @ArrayNotEmpty()
  productImages: string[];
  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  stock: number;
}
