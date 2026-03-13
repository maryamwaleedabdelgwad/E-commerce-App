import { Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CategoryController } from './category.controller';
import Brand, { BrandModel, brandSchema } from 'src/DB/Models/brand.model';
import { MongooseModule } from '@nestjs/mongoose';
import Category, { categorySchema } from 'src/DB/Models/category.model';
import User, { userSchema } from 'src/DB/Models/user.model';
import { JwtModule, JwtService } from '@nestjs/jwt';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Category.name, schema: categorySchema },
      { name: Brand.name, schema: brandSchema },
      { name: User.name, schema: userSchema },
    ]),
  ],
  controllers: [CategoryController],
  providers: [CategoryService, JwtService],
})
export class CategoryModule {}
