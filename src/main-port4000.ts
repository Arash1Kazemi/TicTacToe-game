import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable CORS for development
  app.enableCors();
  
  await app.listen(4000);
  console.log(' Tic-Tac-Toe Game Server (Instance 2) running on http://localhost:4000');
}

bootstrap();
