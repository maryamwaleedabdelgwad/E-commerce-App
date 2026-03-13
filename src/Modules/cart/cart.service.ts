import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCartDto } from './dto/create-cart.dto';
import { REQUEST } from '@nestjs/core';
import { InjectModel } from '@nestjs/mongoose';
import type { AppRequest } from 'lib/Request/request.interface';
import { Model } from 'mongoose';
import Product from 'src/DB/Models/product.model';
import Cart, { HCartDocument } from 'src/DB/Models/cart.model';
import { UpdateCartDto } from './dto/update-cart.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectModel(Cart.name) private cartModel: Model<HCartDocument>,
    @InjectModel(Product.name) private productModel: Model<Product>,
    @Inject(REQUEST) private readonly req: AppRequest,
  ) {}
  async addItemToCart(createCartDto: CreateCartDto) {
    const product = await this.productModel.findById(createCartDto.product);

    if (!product) throw new NotFoundException('Product Not Found');

    if (createCartDto.quantity > product.stock)
      throw new BadRequestException('Product Stock Not Enough');

    let cart = await this.cartModel.findOne({
      userId: this.req.user._id,
    });

    const item = {
      product: product._id,
      quantity: createCartDto.quantity,
      price: product.price,
    };

    if (!cart) {
      const subTotal = product.price * createCartDto.quantity;
      cart = await this.cartModel.create({
        userId: this.req.user._id,
        items: [item],
        subTotal,
        totalPrice: subTotal,
      });

      return cart;
    }

    const isExist = cart.items.find(
      (i) => i.product.toString() === createCartDto.product.toString(),
    );

    if (isExist) {
      isExist.quantity += createCartDto.quantity;
    } else {
      cart.items.push(item);
    }

    cart.subTotal = cart.items.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );

    cart.totalPrice = cart.subTotal;

    await cart.save();

    return cart;
  }
  async removeItemFromCart(id: string) {
    const cart = await this.checkCartExists();
    const isExist = cart.items.find((item) => item.product.toString() === id);
    if (!isExist) throw new NotFoundException('Item Not Found In Cart');
    cart.items = cart.items.filter((item) => item.product.toString() !== id);
    cart.subTotal = cart.items.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );

    cart.totalPrice = cart.subTotal;
    await cart.save();
    return {
      message: `This action removes an item with #${id} from cart`,
      cart,
    };
  }

  async updateItemQuantity(id: string, updateCartDto: UpdateCartDto) {
    const cart = await this.checkCartExists();
    const isExist = cart.items.find((item) => item.product.toString() === id);
    if (!isExist) throw new NotFoundException('Item Not Found In Cart');
    isExist.quantity = updateCartDto.quantity;
    cart.subTotal = cart.items.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );
    cart.totalPrice = cart.subTotal;
    await cart.save();
    return { message: 'quantity updated successfully', cart };
  }
  async clearCart() {
    const cart = await this.checkCartExists();
    await cart.deleteOne();
    return `This action removes a #cart`;
  }
  async getCart() {
    const cart = await this.checkCartExists();
    return cart;
  }
  private async checkCartExists() {
    const cart = await this.cartModel.findOne({ userId: this.req.user._id });
    if (!cart) throw new NotFoundException('Cart Not Found');
    return cart;
  }
}
