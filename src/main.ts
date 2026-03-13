import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { LoggerMiddleware } from './Middleware/logger.middleware';
import * as express from 'express';
async function bootstrap() {
  const port = process.env.PORT || 447;
  const app = await NestFactory.create(AppModule);
  app.use('/uploads', express.static('./src/uploads'));
  // app.use(LoggerMiddleware);
  await app.listen(port, () => {
    console.log(process.env.DB_URL);
    console.log(`Server is running on http://localhost:${port}`);
  });
}
bootstrap();
