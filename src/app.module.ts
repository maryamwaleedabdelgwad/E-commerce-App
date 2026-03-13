import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { resolve } from 'node:path';
import { AuthModule } from './Modules/Auth/auth.module';
import { UserModule } from './Modules/User/user.module';
import { ProductsModule } from './Modules/products/products.module';
import { MongooseModule } from '@nestjs/mongoose';
import { LoggerMiddleware } from './Middleware/logger.middleware';
import { BrandModule } from './Modules/brand/brand.module';
import { CategoryModule } from './Modules/category/category.module';
import { CartModule } from './Modules/cart/cart.module';
import { CouponModule } from './Modules/coupon/coupon.module';
import { OrdersModule } from './Modules/orders/orders.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: resolve('config/dev.env'),
      isGlobal: true,
    }),
    MongooseModule.forRoot(process.env.DB_URL, {
      serverSelectionTimeoutMS: 5000,
      onConnectionCreate(connection) {
        connection.on('connected', () => {
          console.log(`MongoDB connected Successfully`);
        });
        connection.on('disconnected', () => {
          console.log(`MongoDB disconnected !!!`);
        });
      },
    }),
    AuthModule,
    UserModule,
    ProductsModule,
    BrandModule,
    CategoryModule,
    CartModule,
    CouponModule,
    OrdersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
