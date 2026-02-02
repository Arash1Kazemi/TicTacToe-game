import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable CORS for development
  app.enableCors();
  
  await app.listen(3000);
  console.log('🎮 Tic-Tac-Toe Game Server running on http://localhost:3000');
}

bootstrap();
