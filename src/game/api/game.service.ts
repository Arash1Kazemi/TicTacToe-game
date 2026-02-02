import { Injectable } from '@nestjs/common';
import { GameManager, GameManagerState, AIMove, Algorithm } from '../game-manager';
import { Player } from '../board';

@Injectable()
export class GameService {
  private gameManager: GameManager;

  constructor() {
    this.gameManager = new GameManager();
  }

  getGameState(): GameManagerState {
    return this.gameManager.getState();
  }

  newGame(algorithm: Algorithm = 'minimax', startingPlayer: Player = 'X'): GameManagerState {
    return this.gameManager.reset(algorithm, startingPlayer);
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
