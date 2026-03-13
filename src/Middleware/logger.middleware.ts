import {
  BadRequestException,
  Injectable,
  NestMiddleware,
} from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const { method, url } = req;
    console.log(`[${new Date().toISOString()}-${method}-${url}]`);
    next();
  }
}
export const instance: LoggerMiddleware = new LoggerMiddleware();
@Injectable()
export class PreAuthMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    if (!req.headers.authorization)
      throw new BadRequestException('Mising Authorization Headers');
    next();
  }
}
