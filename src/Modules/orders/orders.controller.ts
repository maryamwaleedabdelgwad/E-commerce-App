import {
  Controller,
  Post,
  Body,
  Param,
  Req,
  UseGuards,
  Patch,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import type { AppRequest } from 'lib/Request/request.interface';
import { Types } from 'mongoose';
import { AuthGuard } from 'src/Common/Guard/auth.guard';

@Controller('api/orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post('create-order')
  @UseGuards(AuthGuard)
  create(@Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(createOrderDto);
  }

  @Post('checkout/:orderId')
  @UseGuards(AuthGuard)
  async createCheckoutSession(
    @Param('orderId') orderId: Types.ObjectId,
    @Req() req: AppRequest,
  ) {
    const userId = req.user._id;
    const session = await this.ordersService.createCheckoutSession(
      orderId,
      userId,
    );
    return session;
  }

  @Patch('cancel/:id')
  @UseGuards(AuthGuard)
  cancelOrder(@Param('id') id: string) {
    return this.ordersService.cancelOrder(id);
  }

  @Patch('address/:id')
  @UseGuards(AuthGuard)
  updateOrderAddress(
    @Param('id') id: string,
    @Body('address') address: string,
  ) {
    return this.ordersService.updateOrderAddress(id, address);
  }
  @Post('refund/:orderId')
  @UseGuards(AuthGuard)
  async refundOrder(
    @Param('orderId') orderId: Types.ObjectId,
    @Req() req: AppRequest,
  ) {
    const userId = req.user._id;
    const refund = await this.ordersService.refundOrder(orderId, userId);
    return refund;
  }
}
