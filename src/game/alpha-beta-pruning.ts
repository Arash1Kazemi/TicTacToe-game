import { Board, Player } from './board';

export interface AlphaBetaResult {
  move: number;
  score: number;
  nodesEvaluated: number;
  executionTime: number;
  steps: AlphaBetaStep[];
  pruneCount: number;
}

export interface AlphaBetaStep {
  depth: number;
  position: number;
  score: number;
  player: Player;
  alpha: number;
  beta: number;
  pruned: boolean;
  boardState: (Player | null)[];
}

export class AlphaBetaPruning {
  private nodesEvaluated: number = 0;
  private steps: AlphaBetaStep[] = [];
  private pruneCount: number = 0;
  private readonly MAX_DEPTH = 6; // Limit search depth to prevent infinite recursion

  findBestMove(board: Board, player: Player): AlphaBetaResult {
    this.nodesEvaluated = 0;
    this.steps = [];
    this.pruneCount = 0;
    const startTime = performance.now();

    const availableMoves = board.getAvailableMoves();
    let bestScore = -Infinity;
    let bestMove = availableMoves[0];
    let alpha = -Infinity;
    const beta = Infinity;

    for (const move of availableMoves) {
      const newBoard = board.makeMove(move, player);
      const score = this.alphaBeta(
        newBoard,
        0,
        alpha,
        beta,
        false,
        player,
      );

      this.steps.push({
        depth: 0,
        position: move,
        score,
        player,
        alpha,
        beta,
        pruned: false,
        boardState: newBoard.getBoard(),
      });

      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
      alpha = Math.max(alpha, bestScore);
    }

    const executionTime = performance.now() - startTime;

    return {
      move: bestMove,
      score: bestScore,
      nodesEvaluated: this.nodesEvaluated,
      executionTime,
      steps: this.steps,
      pruneCount: this.pruneCount,
    };
  }

  private alphaBeta(
    board: Board,
    depth: number,
    alpha: number,
    beta: number,
    isMaximizing: boolean,
    player: Player,
  ): number {
    this.nodesEvaluated++;

    const gameState = board.getGameState();
    
    // Stop if we reach terminal state OR max depth
    if (gameState.isTerminal) {
      const score = board.evaluate(player);
      // Adjust score based on depth to prefer faster wins
      if (score > 0) return score - depth;
      if (score < 0) return score + depth;
      return 0;
    }
    
    // Depth limit reached - evaluate current position
    if (depth >= this.MAX_DEPTH) {
      return board.evaluate(player);
    }

    const opponent = player === 'X' ? 'O' : 'X';
    const availableMoves = board.getAvailableMoves();

    if (isMaximizing) {
      let maxScore = -Infinity;
      for (const move of availableMoves) {
        const newBoard = board.makeMove(move, player);
        const score = this.alphaBeta(
          newBoard,
          depth + 1,
          alpha,
          beta,
          false,
          player,
        );
        maxScore = Math.max(maxScore, score);
        alpha = Math.max(alpha, score);
        
        if (beta <= alpha) {
          // Beta cutoff - prune remaining branches
          this.pruneCount++;
          this.steps.push({
            depth: depth + 1,
            position: move,
            score,
            player,
            alpha,
            beta,
            pruned: true,
            boardState: newBoard.getBoard(),
          });
          break;
        }
      }
      return maxScore;
    } else {
      let minScore = Infinity;
      for (const move of availableMoves) {
        const newBoard = board.makeMove(move, opponent);
        const score = this.alphaBeta(
          newBoard,
          depth + 1,
          alpha,
          beta,
          true,
          player,
        );
        minScore = Math.min(minScore, score);
        beta = Math.min(beta, score);
        
        if (beta <= alpha) {
          // Alpha cutoff - prune remaining branches
          this.pruneCount++;
          this.steps.push({
            depth: depth + 1,
            position: move,
            score,
            player: opponent,
            alpha,
            beta,
            pruned: true,
            boardState: newBoard.getBoard(),
          });
          break;
        }
      }
      return minScore;
    }
  }
}
