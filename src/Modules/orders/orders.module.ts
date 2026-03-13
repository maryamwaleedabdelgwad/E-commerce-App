import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { CartModule } from 'src/Modules/cart/cart.module';
import { MongooseModule } from '@nestjs/mongoose';
import { Order, orderSchema } from 'src/DB/Models/order.model';
import { PaymentService } from 'src/Common/Services/payment/payment.service';
import { AuthModule } from '../Auth/auth.module';
import User, { userSchema } from 'src/DB/Models/user.model';

@Module({
  imports: [
    AuthModule,
    CartModule,
    MongooseModule.forFeature([
      { name: Order.name, schema: orderSchema },
      { name: User.name, schema: userSchema },
    ]),
  ],
  controllers: [OrdersController],
  providers: [OrdersService, PaymentService],
})
export class OrdersModule {}
