# Tic-Tac-Toe with Intelligent AI - Continuous Mode

An intelligent Tic-Tac-Toe game implementing **Minimax** and **Alpha-Beta Pruning** algorithms with performance comparison. Features a unique **continuous mode** where the game never draws!

## Features

**Continuous Game Mode**
- Each player can only have 2 pieces on the board at a time
- When placing a 3rd piece, the oldest piece is automatically removed
- Game continues until there's a winner - no draws!
- Creates dynamic, strategic gameplay

**Intelligent AI Agents**
- **Minimax Algorithm**: Exhaustive search for optimal moves
- **Alpha-Beta Pruning**: Optimized Minimax with branch elimination

**Performance Metrics**
- Nodes evaluated comparison
- Execution time tracking
- Pruning efficiency visualization
- Real-time algorithm comparison

**Modern Dark UI**
- Sleek black background with dark theme
- Smooth removal animations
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
2. **Select Algorithm** (Minimax or Alpha-Beta Pruning)
3. **Choose Game Mode:**
   - **You Start (X)** - Play first against the AI
   - **AI Starts (O)** - Let the AI go first, you play second
   - **AI vs AI** - Watch two AI algorithms battle each other!
4. Click on any cell to make your move (in human modes)
5. **Each player can only have 2 pieces** - when you place a 3rd piece, your oldest piece disappears!
6. Keep playing until someone gets 3 in a row - **the game never ends in a draw**!
7. View real-time performance metrics:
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

### Continuous Mode (No Draws!)
- Players alternate turns (Human = X, AI = O)
- **Each player can only have 2 pieces on the board at a time**
- When placing your 3rd piece, **your oldest piece is automatically removed**
- First to get 3 in a row (horizontally, vertically, or diagonally) wins
- **The game continues until there's a winner** - no draws possible!
- Watch pieces fade out when they're removed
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
