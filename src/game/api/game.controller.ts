import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { GameService } from './game.service';
import { Algorithm } from '../game-manager';

@Controller('api/game')
export class GameController {
  constructor(private readonly gameService: GameService) {}

  @Get('state')
  getState() {
    return this.gameService.getGameState();
  }

  @Post('new')
  newGame(@Body() body: { algorithm?: Algorithm }) {
    return this.gameService.newGame(body.algorithm || 'minimax');
  }

  @Post('move/human')
  makeHumanMove(@Body() body: { position: number }) {
    try {
      return {
        success: true,
        gameState: this.gameService.makeHumanMove(body.position),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Post('move/ai')
  makeAIMove() {
    try {
      return {
        success: true,
        ...this.gameService.makeAIMove(),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Post('algorithm')
  setAlgorithm(@Body() body: { algorithm: Algorithm }) {
    this.gameService.setAlgorithm(body.algorithm);
    return { success: true, algorithm: body.algorithm };
  }
}
