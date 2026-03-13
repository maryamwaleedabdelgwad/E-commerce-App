import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { InjectModel } from '@nestjs/mongoose';
import Brand from 'src/DB/Models/brand.model';
import { Model } from 'mongoose';

@Injectable()
export class BrandService {
  constructor(@InjectModel(Brand.name) private brandModel: Model<Brand>) {}
  async create(createBrandDto: CreateBrandDto) {
    const brand = await this.brandModel.findOne({ name: createBrandDto.name });
    if (brand) throw new ConflictException('Brand Already Exists');
    const newBrand = await this.brandModel.create(createBrandDto);
    return { message: 'Brand Created Successfully', data: newBrand };
  }

  async findAll() {
    const brands = await this.brandModel.find();
    if (!brands) throw new BadRequestException('Brand is empty');
    return { message: 'All Brands Fetched Successfully', data: brands };
  }

  async findOne(id: string) {
    const brand = await this.brandModel.findById(id);
    if (!brand) throw new NotFoundException('Brand Not Found');
    return { message: `Brand with ${id} Fetched Successfully`, data: brand };
  }

  async update(id: string, body: UpdateBrandDto) {
    const brand = await this.brandModel.findById(id);
    if (!brand) throw new NotFoundException('Brand Not Found');
    if (body.name) brand.name = body.name;
    if (body.brandImage) brand.brandImage = body.brandImage;
    await brand.save();
    return { message: 'Brand Updated Successfully', data: brand };
  }

  async remove(id: string) {
    const result = await this.brandModel.findByIdAndDelete(id);
    if (!result) {
      throw new NotFoundException('Brand not found');
    }
    return { message: `Brand with ${id} deleted successfully` };
  }
}
