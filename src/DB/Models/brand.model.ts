import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';
import slugify from 'slugify';

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export default class Brand {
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
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  })
  createdBy: Types.ObjectId;
  @Prop({
    type: String,
    required: true,
  })
  brandImage: string;
}

export const brandSchema = SchemaFactory.createForClass(Brand);
brandSchema.pre('save', function () {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true });
  }
});
export type HBrandDocument = HydratedDocument<Brand>;
export const BrandModel = MongooseModule.forFeature([
  {
    name: Brand.name,
    schema: brandSchema,
  },
]);
