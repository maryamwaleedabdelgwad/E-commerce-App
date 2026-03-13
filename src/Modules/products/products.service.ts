import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import Product from 'src/DB/Models/product.model';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import Category from 'src/DB/Models/category.model';
import type { AppRequest } from 'lib/Request/request.interface';
import { REQUEST } from '@nestjs/core';
import slugify from 'slugify';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<Product>,
    @InjectModel(Category.name) private categoryModel: Model<Category>,
    @Inject(REQUEST) private readonly req: AppRequest,
  ) {}
  async create(createProductDto: CreateProductDto, productImages: string[]) {
    const category = await this.categoryModel.findById(
      createProductDto.category,
    );
    if (!category) throw new BadRequestException('Category Not Found');
    const product = await this.productModel.create({
      ...createProductDto,
      productImages,
      createdBy: this.req.user._id,
    });
    return { message: 'Product Added Successfully', data: product };
  }

  async findAll() {
    const products = await this.productModel.find().populate('category');
    return { message: 'All products fetched successfully', data: products };
  }

  async findOne(id: string) {
    const product = await this.productModel.findById(id);
    if (!product) throw new NotFoundException('product not founnd');
    return {
      message: `product with #${id} fetched successfully`,
      data: product,
    };
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    console.log(id);
    console.log(updateProductDto);
    if (updateProductDto.name) {
      updateProductDto.slug = slugify(updateProductDto.name, {
        lower: true,
        strict: true,
      });
    }
    const product = await this.productModel.findByIdAndUpdate(
      id,
      updateProductDto,
      { new: true },
    );
    if (!product) throw new NotFoundException('Product Not Found');
    return { message: 'Product Updated Successfully', data: product };
  }

  async remove(id: string) {
    const product = await this.productModel.findByIdAndDelete(id);
    if (!product) throw new NotFoundException('Product Not Found');
    return { message: `Product with #${id}  Deleted Successfully` };
  }
}
