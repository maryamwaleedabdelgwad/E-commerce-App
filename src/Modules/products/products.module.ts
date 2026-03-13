import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import Product, {
  ProductModel,
  productSchema,
} from 'src/DB/Models/product.model';
import Category, {
  CategoryModel,
  categorySchema,
} from 'src/DB/Models/category.model';
import { MongooseModule } from '@nestjs/mongoose';
import User, { userSchema } from 'src/DB/Models/user.model';
import { JwtService } from '@nestjs/jwt';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Product.name, schema: productSchema },
      { name: Category.name, schema: categorySchema },
      { name: User.name, schema: userSchema },
    ]),
  ],
  controllers: [ProductsController],
  providers: [ProductsService, JwtService],
})
export class ProductsModule {}
