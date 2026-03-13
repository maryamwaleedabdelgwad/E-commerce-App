import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  Request,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import Category from 'src/DB/Models/category.model';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import Brand from 'src/DB/Models/brand.model';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoryService {
  constructor(
    @InjectModel(Brand.name) private brandModel: Model<Brand>,
    @InjectModel(Category.name) private categoryModel: Model<Category>,
  ) {}
  async create(
    createCategoryDto: CreateCategoryDto,
    categoryImage: string,
    id: Types.ObjectId,
  ) {
    console.log(createCategoryDto);
    const createdBy = id;
    const category = await this.categoryModel.findOne({
      name: createCategoryDto.name,
    });
    if (category) throw new ConflictException('Category Already Exists');
    if (createCategoryDto.brands && createCategoryDto.brands.length > 0) {
      const invalidIds = createCategoryDto.brands.find(
        (id) => !Types.ObjectId.isValid(id),
      );

      if (invalidIds) {
        throw new BadRequestException(
          `Invalid Id Format ${invalidIds.toString()}`,
        );
      }
    }
    const foundBrands = await this.brandModel.find({
      _id: { $in: createCategoryDto.brands },
    });
    if (foundBrands.length !== createCategoryDto.brands?.length)
      throw new BadRequestException('missing brands ids');
    const newCategory = await this.categoryModel.create({
      ...createCategoryDto,
      createdBy,
      categoryImage,
    });

    return { message: 'Category Added Successfully', data: newCategory };
  }

  async findAll() {
    const categories = await this.categoryModel.find();
    return { message: 'All categories fetched successfully', data: categories };
  }

  async findOne(id: string) {
    const category = await this.categoryModel.findById(id);
    if (!category) throw new NotFoundException('category not found');
    return { message: 'category fetched successfully', data: category };
  }

  async update(id: string, body: UpdateCategoryDto) {
    const category = await this.categoryModel.findByIdAndUpdate(id, body, {
      new: true,
    });
    if (!category) throw new NotFoundException('category not found');
    await category.save();
    return { message: 'category updated successfully', data: category };
  }

  async remove(id: string) {
    const category = await this.categoryModel.findByIdAndDelete(id);
    console.log(category);
    if (!category) throw new NotFoundException('category not found');
    return { message: 'category deleted successfully' };
  }
}
