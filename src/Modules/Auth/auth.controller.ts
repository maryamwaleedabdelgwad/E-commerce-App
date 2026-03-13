import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Req,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import type {
  confirmEmailDto,
  CreateUserDto,
  resendOtpDto,
  logInDto,
} from './dto/createUser.dto';
import { AuthGuard } from 'src/Common/Guard/auth.guard';
import { LoggingInterceptor } from 'src/Common/Interceptor/logger.interceptor';
import { ResponseInterceptor } from 'src/Common/Interceptor/unifed.response.interceptor';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'node:path';
@UseInterceptors(LoggingInterceptor, ResponseInterceptor)
@Controller('/api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('/signUp')
  signUp(@Body() body: CreateUserDto) {
    return this.authService.signUp(body);
  }

  @Post('/resend-otp')
  async resendOtp(@Body() resendOtp: resendOtpDto) {
    return await this.authService.resendOtp(resendOtp);
  }

  @Patch('/confirm-email')
  async confirmEmail(@Body() confirmEmail: confirmEmailDto) {
    return await this.authService.confirmEmail(confirmEmail);
  }

  @Post('/logIn')
  @HttpCode(HttpStatus.OK)
  async logIn(@Body() body: logInDto) {
    return this.authService.logIn(body);
  }

  @Get('/get-profile')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  getProfile(@Req() req: any) {
    return this.authService.getProfile(req);
  }

  @Post('/upload-profile-image')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: './src/uploads',
        filename: (req, file, callback) => {
          const unquieSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          const filename = `${file.fieldname}-${unquieSuffix}${ext}`;
          callback(null, filename);
        },
      }),
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
      fileFilter: (req, file, callback) => {
        if (!file.mimetype.startsWith('image/')) {
          return callback(
            new BadRequestException('only images are allowed'),
            false,
          );
        }
        callback(null, true);
      },
    }),
  )
  @HttpCode(HttpStatus.OK)
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    return this.authService.uploadFile(file);
  }

  @Post('/upload-images')
  @UseInterceptors(
    FilesInterceptor('images', 5, {
      storage: diskStorage({
        destination: './src/uploads',
        filename: (req, file, callback) => {
          const unquieSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          const filename = `${file.fieldname}-${unquieSuffix}${ext}`;
          callback(null, filename);
        },
      }),
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
      fileFilter: (req, file, callback) => {
        if (!file.mimetype.startsWith('image/')) {
          return callback(
            new BadRequestException('only images are allowed'),
            false,
          );
        }
        callback(null, true);
      },
    }),
  )
  @HttpCode(HttpStatus.OK)
  uploadFiles(@UploadedFiles() files: Express.Multer.File[]) {
    return this.authService.uploadFiles(files);
  }
}
