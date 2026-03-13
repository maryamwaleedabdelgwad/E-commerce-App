import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';
import { OtpTypeEnum } from 'src/Common/Enums/user.enum';
import { emailEvents } from 'src/Common/Utils/Events/email.events';
import { hash } from 'src/Common/Utils/Hashing/hash';
import { HUserDocument } from './user.model';

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export default class Otp {
  @Prop({
    type: String,
    required: true,
    unique: true,
  })
  code: string;
  @Prop({
    type: Date,
    required: true,
  })
  expiredAt: Date;
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  })
  createdBy: Types.ObjectId;
  @Prop({
    type: String,
    enum: OtpTypeEnum,
    required: true,
  })
  type: string;
}

export const otpSchema = SchemaFactory.createForClass(Otp);
otpSchema.index({ expiredAt: 1 }, { expireAfterSeconds: 0 });
otpSchema.pre(
  'save',
  async function (
    this: HOtpDocument & { wasNew: boolean; plainOtp?: string },
    next,
  ) {
    if (this.isModified('code')) {
      this.code = await hash(this.code);
      this.plainOtp = this.code;
      await this.populate('createdBy');
    }
    next();
  },
);
otpSchema.post('save', function (doc, next) {
  const that = this as HOtpDocument & { wasNew: boolean; plainOtp?: string };
  if (that.wasNew && that.plainOtp) {
    emailEvents.emit('confirm-email', {
      to: (that.createdBy as unknown as HUserDocument).email,
      otp: that.plainOtp,
      userName: (that.createdBy as unknown as HUserDocument).userName,
    });
  }
  next();
});
export type HOtpDocument = HydratedDocument<Otp>;
export const OtpModel = MongooseModule.forFeature([
  {
    name: Otp.name,
    schema: otpSchema,
  },
]);
