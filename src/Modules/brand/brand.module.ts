import { Module } from '@nestjs/common';
import { BrandService } from './brand.service';
import { BrandController } from './brand.controller';
import { CategoryModule } from '../category/category.module';
import { MongooseModule } from '@nestjs/mongoose';
import Brand, { brandSchema } from 'src/DB/Models/brand.model';
import { UserModule } from '../User/user.module';
import { AuthModule } from '../Auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Brand.name, schema: brandSchema }]),
    CategoryModule,
    UserModule,
    AuthModule,
  ],
  controllers: [BrandController],
  providers: [BrandService],
})
export class BrandModule {}
