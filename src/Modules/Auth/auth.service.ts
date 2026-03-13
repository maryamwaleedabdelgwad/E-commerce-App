import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import User, { HUserDocument } from 'src/DB/Models/user.model';
import {
  confirmEmailDto,
  CreateUserDto,
  logInDto,
  resendOtpDto,
} from './dto/createUser.dto';
import Otp, { HOtpDocument } from 'src/DB/Models/otp.model';
import { generateOtp } from 'src/Common/Utils/otp.utils';
import { OtpTypeEnum, ProviderEnum } from 'src/Common/Enums/user.enum';
import { compare } from 'src/Common/Utils/Hashing/hash';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'crypto';
import { emailEvents } from 'src/Common/Utils/Events/email.events';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<HUserDocument>,
    @InjectModel(Otp.name)
    private readonly otpModel: Model<HOtpDocument>,
    private jwtService: JwtService,
  ) {}

  async createOtp(userId: Types.ObjectId) {
    const otp = generateOtp();
    const user = await this.userModel.findById(userId);
    await this.otpModel.create({
      createdBy: userId,
      code: otp,
      expiredAt: new Date(Date.now() + 2 * 60 * 1000),
      type: OtpTypeEnum.EMAIL_VERFICATION,
    });
    emailEvents.emit('confirm-email', {
      to: user.email,
      otp,
      userName: user.firstName,
    });
  }
  async signUp(body: CreateUserDto) {
    const { firstName, lastName, email, password } = body;
    const checkUser = await this.userModel.findOne({ email });
    if (checkUser) throw new ConflictException('User Already Exists');
    const user = await this.userModel.create({
      firstName,
      lastName,
      email,
      password,
    });
    await this.createOtp(user._id);
    return { message: 'User Registered Successfully', user };
  }

  async resendOtp(resendOtp: resendOtpDto) {
    const { email } = resendOtp;
    const checkUser = await this.userModel
      .findOne({
        email,
        confirmEmail: { $exists: false },
      })
      .populate([
        { path: 'otp', match: { type: OtpTypeEnum.EMAIL_VERFICATION } },
      ]);
    if (!checkUser) throw new NotFoundException('User Not Found');
    if (checkUser.otp?.length)
      throw new ConflictException('Otp Already Exists');
    await this.createOtp(checkUser._id);
    return { message: 'Otp Resend Successfully' };
  }

  async confirmEmail(confirmEmail: confirmEmailDto) {
    const { email, otp } = confirmEmail;
    const checkUser = await this.userModel
      .findOne({
        email,
      })
      .populate([
        { path: 'otp', match: { type: OtpTypeEnum.EMAIL_VERFICATION } },
      ]);
    console.log(checkUser);
    if (!checkUser) throw new NotFoundException('User Not Found');
    if (checkUser.confirmEmail)
      throw new BadRequestException('Email already confirmed');
    if (checkUser.otp.length == 0) throw new NotFoundException('Otp Not Found');
    if (!(await compare(otp, checkUser.otp[0].code)))
      throw new BadRequestException('Invalid Otp');
    await this.userModel.updateOne(
      { _id: checkUser._id },
      { $set: { confirmEmail: new Date() }, $inc: { __v: 1 } },
    );
    return { message: 'Email Confirmed Successfully' };
  }

  async logIn(logIn: logInDto) {
    const { email, password } = logIn;
    const checkUser = await this.userModel.findOne({
      email,
      confirmEmail: { $exists: true },
      provider: ProviderEnum.SYSTEM,
    });
    if (!checkUser) throw new NotFoundException('User Not Found');
    if (!(await compare(password, checkUser.password)))
      throw new BadRequestException('Invalid Email or Pasword');
    const jwtid = randomUUID();
    const accessToken = this.jwtService.sign(
      {
        id: checkUser._id,
        email: checkUser.email,
      },
      {
        secret: process.env.ACCESS_TOKEN_SECRET,
        expiresIn: Number(process.env.ACCESS_EXPIREDAT),
        jwtid,
      },
    );
    const refreshToken = this.jwtService.sign(
      {
        id: checkUser._id,
        email: checkUser.email,
      },
      {
        secret: process.env.REFRESH_TOKEN_SECRET,
        expiresIn: Number(process.env.REFRESH_EXPIREDAT),
        jwtid,
      },
    );
    return {
      message: 'User LoggedIn Successfully',
      credentials: { accessToken, refreshToken },
    };
  }

  getProfile(req: any) {
    return { message: 'User Profile Fetched Successfully', data: req.user };
  }
  uploadFile(file: Express.Multer.File) {
    return { message: 'File Uploaded Successfully', data: file };
  }

  uploadFiles(files: Express.Multer.File[]) {
    return { message: 'Files Uploaded Successfully', data: files };
  }
}
