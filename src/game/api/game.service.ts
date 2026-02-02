import { Injectable } from '@nestjs/common';
import { GameManager, GameManagerState, AIMove, Algorithm } from '../game-manager';

@Injectable()
export class GameService {
  private gameManager: GameManager;

  constructor() {
    this.gameManager = new GameManager();
  }

  getGameState(): GameManagerState {
    return this.gameManager.getState();
  }

  newGame(algorithm: Algorithm = 'minimax'): GameManagerState {
    return this.gameManager.reset(algorithm);
  }

  makeHumanMove(position: number): GameManagerState {
    return this.gameManager.makeHumanMove(position);
  }

  makeAIMove(): { gameState: GameManagerState; aiMove: AIMove } {
    const aiMove = this.gameManager.makeAIMove();
    const gameState = this.gameManager.getState();
    return { gameState, aiMove };
  }

  setAlgorithm(algorithm: Algorithm): void {
    this.gameManager.setAlgorithm(algorithm);
  }
}
