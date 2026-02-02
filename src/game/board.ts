export type Player = 'X' | 'O' | null;
export type BoardState = Player[];

export interface GameState {
  winner: Player;
  isDraw: boolean;
  isTerminal: boolean;
}

export class Board {
  private board: BoardState;

  constructor(initialBoard?: BoardState) {
    this.board = initialBoard || Array(9).fill(null);
  }

  getBoard(): BoardState {
    return [...this.board];
  }

  makeMove(position: number, player: Player): Board {
    if (this.board[position] !== null) {
      throw new Error('Invalid move: cell already occupied');
    }
    const newBoard = [...this.board];
    newBoard[position] = player;
    return new Board(newBoard);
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
    return this.getAvailableMoves().length === 0 && this.checkWinner() === null;
  }

  isTerminal(): boolean {
    return this.checkWinner() !== null || this.isDraw();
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
