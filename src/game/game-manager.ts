import { Board, Player } from './board';
import { Minimax } from './minimax';
import { AlphaBetaPruning } from './alpha-beta-pruning';

export type Algorithm = 'minimax' | 'alphabeta';

export interface GameManagerState {
  board: (Player | null)[];
  currentPlayer: Player;
  gameOver: boolean;
  winner: Player;
  isDraw: boolean;
  algorithm: Algorithm;
}

export interface AIMove {
  position: number;
  score: number;
  nodesEvaluated: number;
  executionTime: number;
  algorithm: Algorithm;
  pruneCount?: number;
}

export class GameManager {
  private board: Board;
  private currentPlayer: Player;
  private algorithm: Algorithm;

  constructor(algorithm: Algorithm = 'minimax') {
    this.board = new Board();
    this.currentPlayer = 'X'; // Human plays first
    this.algorithm = algorithm;
  }

  getState(): GameManagerState {
    const gameState = this.board.getGameState();
    return {
      board: this.board.getBoard(),
      currentPlayer: this.currentPlayer,
      gameOver: gameState.isTerminal,
      winner: gameState.winner,
      isDraw: gameState.isDraw,
      algorithm: this.algorithm,
    };
  }

  setAlgorithm(algorithm: Algorithm): void {
    this.algorithm = algorithm;
  }

  makeHumanMove(position: number): GameManagerState {
    if (this.board.isTerminal()) {
      throw new Error('Game is already over');
    }

    if (this.currentPlayer !== 'X') {
      throw new Error('Not human turn');
    }

    this.board = this.board.makeMove(position, 'X');
    this.currentPlayer = 'O';
    return this.getState();
  }

  makeAIMove(): AIMove {
    if (this.board.isTerminal()) {
      throw new Error('Game is already over');
    }

    if (this.currentPlayer !== 'O') {
      throw new Error('Not AI turn');
    }

    let result: AIMove;

    if (this.algorithm === 'minimax') {
      const minimax = new Minimax();
      const minimaxResult = minimax.findBestMove(this.board, 'O');
      result = {
        position: minimaxResult.move,
        score: minimaxResult.score,
        nodesEvaluated: minimaxResult.nodesEvaluated,
        executionTime: minimaxResult.executionTime,
        algorithm: 'minimax',
      };
    } else {
      const alphaBeta = new AlphaBetaPruning();
      const alphaBetaResult = alphaBeta.findBestMove(this.board, 'O');
      result = {
        position: alphaBetaResult.move,
        score: alphaBetaResult.score,
        nodesEvaluated: alphaBetaResult.nodesEvaluated,
        executionTime: alphaBetaResult.executionTime,
        algorithm: 'alphabeta',
        pruneCount: alphaBetaResult.pruneCount,
      };
    }

    this.board = this.board.makeMove(result.position, 'O');
    this.currentPlayer = 'X';

    return result;
  }

  reset(algorithm?: Algorithm): GameManagerState {
    this.board = new Board();
    this.currentPlayer = 'X';
    if (algorithm) {
      this.algorithm = algorithm;
    }
    return this.getState();
  }
}
