import { IsString, Length, IsMongoId } from 'class-validator';
import { Types } from 'mongoose';

export class UpdateBrandDto {
  @IsString()
  @Length(3, 20)
  name: string;
  @IsString()
  brandImage: string;
  @IsMongoId()
  createdBy: Types.ObjectId;
}
