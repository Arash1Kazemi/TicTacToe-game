export type Player = 'X' | 'O' | null;
export type BoardState = Player[];

export interface GameState {
  winner: Player;
  isDraw: boolean;
  isTerminal: boolean;
}

export interface MoveHistory {
  player: Player;
  position: number;
}

/**
 * Board class implementing a continuous Tic-Tac-Toe game.
 * 
 * Rules:
 * - Each player can only have a maximum of 2 pieces on the board
 * - When a player places their 3rd piece, their oldest piece is automatically removed
 * - The game continues until there is a winner (no draws possible)
 * - This creates dynamic, strategic gameplay where position matters
 */
export class Board {
  private board: BoardState;
  private moveHistory: MoveHistory[];
  private maxPiecesPerPlayer: number = 2;

  constructor(initialBoard?: BoardState, moveHistory?: MoveHistory[]) {
    this.board = initialBoard || Array(9).fill(null);
    this.moveHistory = moveHistory || [];
  }

  getBoard(): BoardState {
    return [...this.board];
  }

  getMoveHistory(): MoveHistory[] {
    return [...this.moveHistory];
  }

  getPlayerPieceCount(player: Player): number {
    return this.board.filter(cell => cell === player).length;
  }

  getOldestMove(player: Player): number | null {
    const playerMoves = this.moveHistory.filter(move => move.player === player);
    return playerMoves.length > 0 ? playerMoves[0].position : null;
  }

  makeMove(position: number, player: Player): Board {
    if (this.board[position] !== null) {
      throw new Error('Invalid move: cell already occupied');
    }
    
    const newBoard = [...this.board];
    const newMoveHistory = [...this.moveHistory];
    
    // First, place the new piece
    newBoard[position] = player;
    newMoveHistory.push({ player, position });
    
    // Create temporary board to check for winner
    const tempBoard = new Board(newBoard, newMoveHistory);
    
    // If this move creates a winner, DON'T remove any pieces
    if (tempBoard.checkWinner() !== null) {
      return tempBoard;
    }
    
    // No winner yet - check if we need to remove oldest piece
    const playerPieceCount = newBoard.filter(cell => cell === player).length;
    
    if (playerPieceCount > this.maxPiecesPerPlayer) {
      // Remove the oldest piece of this player (not including the one we just placed)
      const oldestMovePos = this.getOldestMove(player);
      if (oldestMovePos !== null) {
        newBoard[oldestMovePos] = null;
        // Remove the oldest move from history
        const oldestMoveIndex = newMoveHistory.findIndex(
          move => move.player === player && move.position === oldestMovePos
        );
        if (oldestMoveIndex !== -1) {
          newMoveHistory.splice(oldestMoveIndex, 1);
        }
      }
    }
    
    return new Board(newBoard, newMoveHistory);
  }

  getAvailableMoves(): number[] {
    return this.board
      .map((cell, index) => (cell === null ? index : -1))
      .filter((index) => index !== -1);
  }

  checkWinner(): Player {
    const winPatterns = [
      [0, 1, 2], // top row
      [3, 4, 5], // middle row
      [6, 7, 8], // bottom row
      [0, 3, 6], // left column
      [1, 4, 7], // middle column
      [2, 5, 8], // right column
      [0, 4, 8], // diagonal \
      [2, 4, 6], // diagonal /
    ];

    for (const pattern of winPatterns) {
      const [a, b, c] = pattern;
      if (
        this.board[a] !== null &&
        this.board[a] === this.board[b] &&
        this.board[a] === this.board[c]
      ) {
        return this.board[a];
      }
    }

    return null;
  }

  isDraw(): boolean {
    // Game never draws - continues until there's a winner
    return false;
  }

  isTerminal(): boolean {
    // Game only ends when there's a winner
    return this.checkWinner() !== null;
  }

  getGameState(): GameState {
    return {
      winner: this.checkWinner(),
      isDraw: this.isDraw(),
      isTerminal: this.isTerminal(),
    };
  }

  evaluate(player: Player): number {
    const winner = this.checkWinner();
    if (winner === player) return 10;
    if (winner !== null) return -10;
    return 0;
  }
}
