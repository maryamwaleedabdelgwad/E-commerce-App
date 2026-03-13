import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import User, { UserModel, userSchema } from 'src/DB/Models/user.model';
import Otp, { OtpModel, otpSchema } from 'src/DB/Models/otp.model';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { UserModule } from '../User/user.module';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: userSchema },
      { name: Otp.name, schema: otpSchema },
    ]),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtService],
  exports: [MongooseModule, JwtService],
})
export class AuthModule {
  constructor() {}
}
