import { Module } from '@nestjs/common';
import { CartService } from './cart.service';
import { CartController } from './cart.controller';
import Cart, { CartModel, cartSchema } from 'src/DB/Models/cart.model';
import Product, {
  ProductModel,
  productSchema,
} from 'src/DB/Models/product.model';
import { MongooseModule } from '@nestjs/mongoose';
import User, { userSchema } from 'src/DB/Models/user.model';
import { JwtService } from '@nestjs/jwt';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Cart.name, schema: cartSchema },
      { name: Product.name, schema: productSchema },
      { name: User.name, schema: userSchema },
    ]),
  ],
  controllers: [CartController],
  providers: [CartService, JwtService],
  exports: [MongooseModule],
})
export class CartModule {}
