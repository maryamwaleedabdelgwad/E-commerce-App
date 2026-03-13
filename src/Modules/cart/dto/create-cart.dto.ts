import { Type } from 'class-transformer';
import { IsMongoId, IsNotEmpty, IsNumber } from 'class-validator';
import { ICreateCartItems } from 'lib/Cart/create-cart.interface';
import type { ProductInterface } from 'lib/Products/product.interface';
import { Types } from 'mongoose';
import { CreateProductDto } from 'src/Modules/products/dto/create-product.dto';

export class CreateCartDto implements ICreateCartItems {
  @IsMongoId()
  @IsNotEmpty()
  product: Types.ObjectId;
  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  quantity: number;
}
