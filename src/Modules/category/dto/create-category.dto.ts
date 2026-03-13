import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Types } from 'mongoose';

export class CreateCategoryDto {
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
  // @IsMongoId()
  // @IsNotEmpty()
  // createdBy: Types.ObjectId;
  @IsMongoId({ each: true })
  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  brands?: Types.ObjectId[];
}
