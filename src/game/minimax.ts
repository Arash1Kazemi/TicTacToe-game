import { Board, Player } from './board';

export interface MinimaxResult {
  move: number;
  score: number;
  nodesEvaluated: number;
  executionTime: number;
  steps: MinimaxStep[];
}

export interface MinimaxStep {
  depth: number;
  position: number;
  score: number;
  player: Player;
  boardState: (Player | null)[];
}

export class Minimax {
  private nodesEvaluated: number = 0;
  private steps: MinimaxStep[] = [];
  private readonly MAX_DEPTH = 6; // Limit search depth to prevent infinite recursion

  findBestMove(board: Board, player: Player): MinimaxResult {
    this.nodesEvaluated = 0;
    this.steps = [];
    const startTime = performance.now();

    const availableMoves = board.getAvailableMoves();
    let bestScore = -Infinity;
    let bestMove = availableMoves[0];

    for (const move of availableMoves) {
      const newBoard = board.makeMove(move, player);
      const score = this.minimax(newBoard, 0, false, player);

      this.steps.push({
        depth: 0,
        position: move,
        score,
        player,
        boardState: newBoard.getBoard(),
      });

      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
    }

    const executionTime = performance.now() - startTime;

    return {
      move: bestMove,
      score: bestScore,
      nodesEvaluated: this.nodesEvaluated,
      executionTime,
      steps: this.steps,
    };
  }

  private minimax(
    board: Board,
    depth: number,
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
        const score = this.minimax(newBoard, depth + 1, false, player);
        maxScore = Math.max(maxScore, score);
      }
      return maxScore;
    } else {
      let minScore = Infinity;
      for (const move of availableMoves) {
        const newBoard = board.makeMove(move, opponent);
        const score = this.minimax(newBoard, depth + 1, true, player);
        minScore = Math.min(minScore, score);
      }
      return minScore;
    }
  }
}
