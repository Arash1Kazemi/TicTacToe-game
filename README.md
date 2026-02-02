# Tic-Tac-Toe with Intelligent AI

An intelligent Tic-Tac-Toe game implementing **Minimax** and **Alpha-Beta Pruning** algorithms with performance comparison.

## Features

✨ **Complete Game Logic**
- 3×3 Tic-Tac-Toe board
- Win/Loss/Draw detection
- Move validation

🤖 **Intelligent AI Agents**
- **Minimax Algorithm**: Exhaustive search for optimal moves
- **Alpha-Beta Pruning**: Optimized Minimax with branch elimination

📊 **Performance Metrics**
- Nodes evaluated comparison
- Execution time tracking
- Pruning efficiency visualization
- Real-time algorithm comparison

🎨 **Modern UI**
- Responsive design
- Beautiful gradients and animations
- Real-time move history
- Algorithm selection interface

## Technology Stack

- **Backend**: NestJS (TypeScript)
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Algorithms**: Minimax, Alpha-Beta Pruning

## Installation

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Start the server
npm start
```

## Development

```bash
# Run in development mode with hot reload
npm run dev

# Or with nodemon
npm run dev:watch
```

## Usage

1. Open your browser and navigate to `http://localhost:3000`
2. Select an algorithm (Minimax or Alpha-Beta Pruning)
3. Click on any cell to make your move (you play as X)
4. Watch the AI respond with optimal moves (AI plays as O)
5. View real-time performance metrics:
   - Number of nodes evaluated
   - Execution time
   - Branches pruned (Alpha-Beta only)

## Algorithm Comparison

### Minimax
- Evaluates **all possible game states** exhaustively
- Guarantees optimal play
- Higher computational cost

### Alpha-Beta Pruning
- Optimizes Minimax by **eliminating irrelevant branches**
- Same optimal result as Minimax
- **50-90% fewer node evaluations**
- Significantly faster execution time

## Game Rules

- Players alternate turns (Human = X, AI = O)
- First to get 3 in a row (horizontally, vertically, or diagonally) wins
- If all cells are filled with no winner, the game is a draw
- Illegal moves are prevented

## Project Structure

```
├── src/
│   ├── main.ts                 # Application entry point
│   ├── app.module.ts            # Root module
│   └── game/
│       ├── board.ts             # Game board logic
│       ├── minimax.ts           # Minimax algorithm
│       ├── alpha-beta-pruning.ts # Alpha-Beta Pruning
│       ├── game-manager.ts      # Game state management
│       └── api/
│           ├── game.module.ts   # Game API module
│           ├── game.controller.ts # REST endpoints
│           └── game.service.ts  # Business logic
├── public/
│   ├── index.html              # Game UI
│   ├── styles.css              # Styling
│   └── game.js                 # Frontend logic
├── package.json
└── tsconfig.json
```

## API Endpoints

- `GET /api/game/state` - Get current game state
- `POST /api/game/new` - Start a new game
- `POST /api/game/move/human` - Make a human move
- `POST /api/game/move/ai` - Request AI move
- `POST /api/game/algorithm` - Change algorithm

## License

MIT
