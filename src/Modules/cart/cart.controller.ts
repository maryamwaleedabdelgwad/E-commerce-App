import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { CreateCartDto } from './dto/create-cart.dto';
import { AuthGuard } from 'src/Common/Guard/auth.guard';
import { UpdateCartDto } from './dto/update-cart.dto';

@Controller('/api/cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post('add-item-to-cart')
  @UseGuards(AuthGuard)
  addItemToCart(@Body() createCartDto: CreateCartDto) {
    return this.cartService.addItemToCart(createCartDto);
  }
  @Get('get-cart')
  @UseGuards(AuthGuard)
  getCart() {
    return this.cartService.getCart();
  }
  @Patch(':id')
  @UseGuards(AuthGuard)
  updateItemQuantity(
    @Param('id') id: string,
    @Body() updateCartDto: UpdateCartDto,
  ) {
    return this.cartService.updateItemQuantity(id, updateCartDto);
  }
  @Delete('clear-cart')
  @UseGuards(AuthGuard)
  clearCart() {
    return this.cartService.clearCart();
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  removeItemFromCart(@Param('id') id: string) {
    return this.cartService.removeItemFromCart(id);
  }
}
