import {
  MongooseModule,
  Prop,
  Schema,
  SchemaFactory,
  Virtual,
} from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { GenderEnum, ProviderEnum } from 'src/Common/Enums/user.enum';
import { hash } from 'src/Common/Utils/Hashing/hash';
import { HOtpDocument } from './otp.model';

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export default class User {
  @Prop({
    type: String,
    required: true,
    minLength: 2,
    maxLength: 20,
    trim: true,
  })
  firstName: string;
  @Prop({
    type: String,
    required: true,
    minLength: 2,
    maxLength: 20,
    trim: true,
  })
  lastName: string;
  @Virtual({
    get: function (this: HUserDocument) {
      return this.firstName + ' ' + this.lastName;
    },
    set: function (this: HUserDocument, value: string) {
      const [firstName, lastName] = value.split(' ') || [];
      this.set({ firstName, lastName });
    },
  })
  userName: string;
  @Prop({
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  })
  email: string;
  @Prop({
    type: String,
    required: function (this: HUserDocument) {
      return this.provider === 'GOOGLE' ? false : true;
    },
  })
  password: string;
  @Prop({
    type: String,
  })
  confirmPassword: string;
  @Prop({
    type: Date,
  })
  confirmEmail: Date;
  @Prop({
    type: String,
  })
  confirmEmailOtp: string;
  @Prop({
    type: String,
    enum: {
      values: Object.values(GenderEnum),
      message: '{VALUE} is not vaild gender',
    },
    default: GenderEnum.FEMALE,
  })
  gender: string;
  @Prop({
    type: String,
    enum: {
      values: Object.values(ProviderEnum),
      message: '{VALUE} is not vaild provider',
    },
    default: ProviderEnum.SYSTEM,
  })
  provider: string;

  @Virtual()
  otp: HOtpDocument[];
}

export const userSchema = SchemaFactory.createForClass(User);
userSchema.virtual('otp', {
  localField: '_id',
  foreignField: 'createdBy',
  ref: 'Otp',
});
userSchema.pre('save', async function (next) {
  if (this.isModified('password')) {
    this.password = await hash(this.password);
  }
  next();
});
export type HUserDocument = HydratedDocument<User>;
export const UserModel = MongooseModule.forFeature([
  {
    name: User.name,
    schema: userSchema,
  },
]);
