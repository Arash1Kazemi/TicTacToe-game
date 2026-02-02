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
  removedPosition?: number; // Position that was removed (if any)
}

export class GameManager {
  private board: Board;
  private currentPlayer: Player;
  private algorithm: Algorithm;

  constructor(algorithm: Algorithm = 'minimax', startingPlayer: Player = 'X') {
    this.board = new Board();
    this.currentPlayer = startingPlayer;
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

    const humanPlayer = this.currentPlayer;
    this.board = this.board.makeMove(position, humanPlayer);
    this.currentPlayer = humanPlayer === 'X' ? 'O' : 'X';
    return this.getState();
  }

  makeAIMove(): AIMove {
    if (this.board.isTerminal()) {
      throw new Error('Game is already over');
    }

    const aiPlayer = this.currentPlayer;
    const availableMoves = this.board.getAvailableMoves();
    
    // For first move on empty board, choose randomly to save computation
    if (availableMoves.length === 9) {
      const randomMove = availableMoves[Math.floor(Math.random() * availableMoves.length)];
      this.board = this.board.makeMove(randomMove, aiPlayer);
      this.currentPlayer = aiPlayer === 'X' ? 'O' : 'X';
      
      return {
        position: randomMove,
        score: 0,
        nodesEvaluated: 1,
        executionTime: 0,
        algorithm: this.algorithm,
      };
    }

    let result: AIMove;

    if (this.algorithm === 'minimax') {
      const minimax = new Minimax();
      const minimaxResult = minimax.findBestMove(this.board, aiPlayer);
      result = {
        position: minimaxResult.move,
        score: minimaxResult.score,
        nodesEvaluated: minimaxResult.nodesEvaluated,
        executionTime: minimaxResult.executionTime,
        algorithm: 'minimax',
      };
    } else {
      const alphaBeta = new AlphaBetaPruning();
      const alphaBetaResult = alphaBeta.findBestMove(this.board, aiPlayer);
      result = {
        position: alphaBetaResult.move,
        score: alphaBetaResult.score,
        nodesEvaluated: alphaBetaResult.nodesEvaluated,
        executionTime: alphaBetaResult.executionTime,
        algorithm: 'alphabeta',
        pruneCount: alphaBetaResult.pruneCount,
      };
    }

    this.board = this.board.makeMove(result.position, aiPlayer);
    this.currentPlayer = aiPlayer === 'X' ? 'O' : 'X';

    return result;
  }

  reset(algorithm?: Algorithm, startingPlayer: Player = 'X'): GameManagerState {
    this.board = new Board();
    this.currentPlayer = startingPlayer;
    if (algorithm) {
      this.algorithm = algorithm;
    }
    return this.getState();
  }
}
