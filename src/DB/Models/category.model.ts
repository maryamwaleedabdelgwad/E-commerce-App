import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';
import slugify from 'slugify';

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export default class Category {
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
    maxLength: 20,
  })
  slug: string;
  @Prop({
    type: String,
    minLength: 3,
    maxLength: 5000,
  })
  description: string;
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  })
  createdBy: Types.ObjectId;
  @Prop({
    type: String,
    required: true,
  })
  categoryImage: string;
  @Prop({
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Brand' }],
  })
  brands: Types.ObjectId[];
}

export const categorySchema = SchemaFactory.createForClass(Category);
categorySchema.pre('save', function () {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true });
  }
});
export type HCategoryDocument = HydratedDocument<Category>;
export const CategoryModel = MongooseModule.forFeature([
  {
    name: Category.name,
    schema: categorySchema,
  },
]);
