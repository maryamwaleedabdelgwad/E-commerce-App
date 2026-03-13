import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { Order } from 'src/DB/Models/order.model';
import { REQUEST } from '@nestjs/core';
import { InjectModel } from '@nestjs/mongoose';
import type { AppRequest } from 'lib/Request/request.interface';
import { Model, Types } from 'mongoose';
import Cart, { HCartDocument } from 'src/DB/Models/cart.model';
import {
  ICreateOrderItems,
  OrderStatus,
  PaymentMethod,
} from 'lib/order/create-order.interface';
import { TAX } from 'lib/order/order.interface';
import type { HUserDocument } from 'src/DB/Models/user.model';
import { PaymentService } from 'src/Common/Services/payment/payment.service';
import Stripe from 'stripe';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<Order>,
    @InjectModel(Cart.name) private cartModel: Model<HCartDocument>,
    @Inject(REQUEST) private readonly req: AppRequest,
    private readonly paymentService: PaymentService,
  ) {}
  async create(createOrderDto: CreateOrderDto) {
    const cart = await this.cartModel
      .findById(createOrderDto.cart)
      .populate('items.product');
    if (!cart || !cart.items.length)
      throw new NotFoundException('Cart Not Found Or Empty');
    const items: ICreateOrderItems[] = cart.items.map((item) => {
      return {
        title: (item.product as any).name,
        quantity: item.quantity,
        price: item.price,
        product: item.product,
      };
    });
    const userId = this.req.user._id;
    const subTotal = cart.subTotal;

    const discountValue = cart.subTotal - cart.totalPrice;
    const discountPercent = Math.ceil((discountValue / cart.subTotal) * 100);

    const priceAfterDiscount = subTotal - discountValue;

    const tax = priceAfterDiscount * TAX;

    const totalPrice = priceAfterDiscount + tax;
    const order = await this.orderModel.create({
      address: createOrderDto.address,
      paymentMethod: createOrderDto.paymentMethod,
      items,
      cart: cart._id,
      userId,
      subTotal,
      totalPrice,
      discount: discountPercent,
    });
    return { message: 'Order Created Successfully', data: order };
  }

  async cancelOrder(id: string) {
    const order = await this.orderModel.findById(id);
    if (!order) throw new NotFoundException('Order Not Found');
    if (
      order.orderStatus == OrderStatus.SHIPPED ||
      order.orderStatus == OrderStatus.DELIVERED ||
      order.orderStatus == OrderStatus.CANCELLED
    ) {
      throw new BadRequestException(
        'order is already delivered , shipped or cancelled canot be cancelled',
      );
    }
    order.orderStatus = OrderStatus.CANCELLED;
    await order.save();
    return { message: 'Order Cancelled Successfully', data: order };
  }

  async updateOrderAddress(id: string, address: string) {
    const order = await this.orderModel.findById(id);
    if (!order) throw new NotFoundException('Order Not Found');
    if (
      order.orderStatus == OrderStatus.SHIPPED ||
      order.orderStatus == OrderStatus.DELIVERED ||
      order.orderStatus == OrderStatus.CANCELLED
    ) {
      throw new BadRequestException(
        'order is already delivered , shipped or cancelled canot be cancelled',
      );
    }
    order.address = address;
    await order.save();
    return { message: 'OrderAddress Updated Successfully', data: order };
  }

  async createCheckoutSession(orderId: Types.ObjectId, userId: Types.ObjectId) {
    const order = await this.orderModel
      .findOne({
        _id: orderId,
        userId: userId,
        orderStatus: OrderStatus.PENDING,
        paymentMethod: PaymentMethod.CARD,
      })
      .populate([{ path: 'userId' }, { path: 'cart' }]);
    console.log(order);
    if (!order) throw new NotFoundException('order not found');
    const amount = order.totalPrice ?? order.subTotal ?? 0;
    const line_items = [
      {
        price_data: {
          currency: 'egp',
          product_data: {
            name: `order ${(order.userId as unknown as HUserDocument).firstName}`,
            description: `Payment for order on Address ${order.address}`,
          },
          unit_amount: Math.round(amount * 100),
        },
        quantity: 1,
      },
    ];
    const discounts: Stripe.Checkout.SessionCreateParams.Discount[] = [];
    if (order.discount) {
      const coupon = await this.paymentService.createCoupon({
        duration: 'once',
        currency: 'egp',
        percent_off: order.discount,
      });
      discounts.push({ coupon: coupon.id });
    }
    const session = this.paymentService.checkoutSession({
      customer_email: (order.userId as unknown as HUserDocument).email,
      line_items: line_items,
      mode: 'payment',
      discounts,
      metadata: {
        orderId: orderId.toString(),
      },
    });
    const method = await this.paymentService.createPaymentMethod({
      type: 'card',
      card: { token: 'tok_visa' },
    });
    const intent = await this.paymentService.createPaymentIntent({
      amount: order.subTotal * 100,
      currency: 'egp',
      payment_method: method.id,
      payment_method_types: [PaymentMethod.CARD],
    });
    order.intentId = intent.id;
    await order.save();
    await this.paymentService.confirmPaymentIntent(intent.id);
    return session;
  }

  async refundOrder(orderId: Types.ObjectId, userId: Types.ObjectId) {
    let order = await this.orderModel.findOne({
      _id: orderId,
      userId: userId,
      paymentMethod: PaymentMethod.CARD,
    });
    console.log(order);
    if (!order) throw new NotFoundException('order not found');
    if (!order.intentId)
      throw new BadRequestException('No Payment Intent For This Order');
    const refund = await this.paymentService.createRefund(order.intentId);
    order = await this.orderModel.findByIdAndUpdate(
      orderId,
      {
        orderStatus: OrderStatus.CANCELLED,
        refundId: refund.id,
        refundAt: new Date(),
        $unset: { intentId: true },
        $inc: { __v: 1 },
      },
      { new: true },
    );
    return order;
  }
}
