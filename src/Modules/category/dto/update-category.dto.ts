import {
  IsString,
  IsNotEmpty,
  MinLength,
  MaxLength,
  IsOptional,
  IsMongoId,
  IsArray,
  ArrayNotEmpty,
  ArrayUnique,
} from 'class-validator';
import { Types } from 'mongoose';

export class UpdateCategoryDto {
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
  @IsMongoId({ each: true })
  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  brands?: Types.ObjectId[];
  categoryImage: string;
}
