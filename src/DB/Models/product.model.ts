import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';
import slugify from 'slugify';
import User from './user.model';
import { ProductInterface } from 'lib/Products/product.interface';

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export default class Product implements ProductInterface {
  @Prop({
    type: String,
    required: true,
    minLength: 3,
    maxLength: 20,
  })
  name: string;
  @Prop({
    type: String,
    minLength: 3,
    maxLength: 200,
  })
  slug: string;
  @Prop({
    type: Number,
    required: true,
  })
  price: number;
  @Prop({
    type: Number,
    required: true,
  })
  quantity: number;
  @Prop({
    type: String,
    minLength: 3,
    maxLength: 5000,
  })
  description: string;
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: User.name,
  })
  createdBy: Types.ObjectId;
  @Prop([
    {
      type: String,
      required: true,
    },
  ])
  productImages: string[];
  @Prop({
    type: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand' },
  })
  category: Types.ObjectId;
  @Prop({
    type: Number,
    required: true,
  })
  stock: number;
}

export const productSchema = SchemaFactory.createForClass(Product);
productSchema.pre('save', function () {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true });
  }
});
export type HProductDocument = HydratedDocument<Product>;
export const ProductModel = MongooseModule.forFeature([
  {
    name: Product.name,
    schema: productSchema,
  },
]);
