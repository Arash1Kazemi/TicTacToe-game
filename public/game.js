class TicTacToeGame {
    constructor() {
        this.API_BASE = '/api/game';
        this.currentAlgorithm = 'minimax';
        this.moveHistory = [];
        this.isProcessing = false;
        
        this.initializeElements();
        this.attachEventListeners();
        this.startNewGame();
    }

    initializeElements() {
        this.board = document.getElementById('board');
        this.cells = document.querySelectorAll('.cell');
        this.turnText = document.getElementById('turn-text');
        this.newGameBtn = document.getElementById('new-game-btn');
        this.minimaxBtn = document.getElementById('minimax-btn');
        this.alphabetaBtn = document.getElementById('alphabeta-btn');
        this.resultModal = document.getElementById('result-modal');
        this.resultTitle = document.getElementById('result-title');
        this.resultMessage = document.getElementById('result-message');
        this.playAgainBtn = document.getElementById('play-again-btn');
        
        // Metrics elements
        this.algorithmUsed = document.getElementById('algorithm-used');
        this.nodesEvaluated = document.getElementById('nodes-evaluated');
        this.executionTime = document.getElementById('execution-time');
        this.pruneCount = document.getElementById('prune-count');
        this.pruneCard = document.getElementById('prune-card');
        this.aiMove = document.getElementById('ai-move');
        this.aiScore = document.getElementById('ai-score');
        this.moveHistoryDiv = document.getElementById('move-history');
    }

    attachEventListeners() {
        this.cells.forEach(cell => {
            cell.addEventListener('click', (e) => this.handleCellClick(e));
        });

        this.newGameBtn.addEventListener('click', () => this.startNewGame());
        this.playAgainBtn.addEventListener('click', () => this.closeModalAndNewGame());

        this.minimaxBtn.addEventListener('click', () => this.selectAlgorithm('minimax'));
        this.alphabetaBtn.addEventListener('click', () => this.selectAlgorithm('alphabeta'));
    }

    async selectAlgorithm(algorithm) {
        this.currentAlgorithm = algorithm;
        
        // Update UI
        this.minimaxBtn.classList.toggle('active', algorithm === 'minimax');
        this.alphabetaBtn.classList.toggle('active', algorithm === 'alphabeta');
        
        // Update prune card visibility
        this.pruneCard.style.display = algorithm === 'alphabeta' ? 'block' : 'none';
    }

    async startNewGame() {
        this.moveHistory = [];
        this.updateMoveHistory();
        this.resetMetrics();
        
        try {
            const response = await fetch(`${this.API_BASE}/new`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ algorithm: this.currentAlgorithm })
            });
            
            const data = await response.json();
            this.updateBoard(data);
            this.turnText.textContent = 'Your Turn (X)';
            this.isProcessing = false;
        } catch (error) {
            console.error('Error starting new game:', error);
        }
    }

    async handleCellClick(event) {
        if (this.isProcessing) return;
        
        const cell = event.target;
        const position = parseInt(cell.dataset.index);
        
        if (cell.classList.contains('filled')) return;
        
        this.isProcessing = true;
        
        try {
            // Make human move
            const humanResponse = await fetch(`${this.API_BASE}/move/human`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ position })
            });
            
            const humanData = await humanResponse.json();
            
            if (!humanData.success) {
                console.error('Invalid move:', humanData.error);
                this.isProcessing = false;
                return;
            }
            
            this.updateBoard(humanData.gameState);
            this.addMoveToHistory('Human (X)', position);
            
            // Check if game is over
            if (humanData.gameState.gameOver) {
                this.showGameResult(humanData.gameState);
                this.isProcessing = false;
                return;
            }
            
            // AI's turn
            this.turnText.textContent = 'AI Thinking...';
            
            // Small delay for better UX
            await new Promise(resolve => setTimeout(resolve, 300));
            
            const aiResponse = await fetch(`${this.API_BASE}/move/ai`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            
            const aiData = await aiResponse.json();
            
            if (!aiData.success) {
                console.error('AI move error:', aiData.error);
                this.isProcessing = false;
                return;
            }
            
            this.updateBoard(aiData.gameState);
            this.updateMetrics(aiData.aiMove);
            this.addMoveToHistory('AI (O)', aiData.aiMove.position);
            
            // Check if game is over
            if (aiData.gameState.gameOver) {
                this.showGameResult(aiData.gameState);
            } else {
                this.turnText.textContent = 'Your Turn (X)';
            }
            
            this.isProcessing = false;
            
        } catch (error) {
            console.error('Error during game:', error);
            this.isProcessing = false;
        }
    }

    updateBoard(gameState) {
        gameState.board.forEach((value, index) => {
            const cell = this.cells[index];
            
            if (value && !cell.classList.contains('filled')) {
                cell.textContent = value;
                cell.classList.add('filled', value.toLowerCase());
            }
        });
        
        // Check for winning cells
        if (gameState.winner) {
            this.highlightWinningCells(gameState.board, gameState.winner);
        }
    }

    highlightWinningCells(board, winner) {
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
            [0, 4, 8], [2, 4, 6] // diagonals
        ];

        for (const pattern of winPatterns) {
            const [a, b, c] = pattern;
            if (board[a] === winner && board[b] === winner && board[c] === winner) {
                this.cells[a].classList.add('winning');
                this.cells[b].classList.add('winning');
                this.cells[c].classList.add('winning');
                break;
            }
        }
    }

    updateMetrics(aiMove) {
        this.algorithmUsed.textContent = aiMove.algorithm === 'minimax' ? 'Minimax' : 'Alpha-Beta Pruning';
        this.nodesEvaluated.textContent = aiMove.nodesEvaluated.toLocaleString();
        this.executionTime.textContent = `${aiMove.executionTime.toFixed(2)} ms`;
        this.aiMove.textContent = `Position ${aiMove.position}`;
        this.aiScore.textContent = aiMove.score;
        
        if (aiMove.algorithm === 'alphabeta' && aiMove.pruneCount !== undefined) {
            this.pruneCount.textContent = aiMove.pruneCount.toLocaleString();
            this.pruneCard.style.display = 'block';
        }
    }

    resetMetrics() {
        this.algorithmUsed.textContent = '-';
        this.nodesEvaluated.textContent = '-';
        this.executionTime.textContent = '-';
        this.aiMove.textContent = '-';
        this.aiScore.textContent = '-';
        this.pruneCount.textContent = '-';
        
        // Clear board
        this.cells.forEach(cell => {
            cell.textContent = '';
            cell.className = 'cell';
        });
    }

    addMoveToHistory(player, position) {
        this.moveHistory.push({ player, position });
        this.updateMoveHistory();
    }

    updateMoveHistory() {
        this.moveHistoryDiv.innerHTML = '';
        
        this.moveHistory.forEach((move, index) => {
            const moveItem = document.createElement('div');
            moveItem.className = `move-item ${move.player.includes('Human') ? 'human' : 'ai'}`;
            moveItem.innerHTML = `
                <span class="move-player">${move.player}</span>
                <span class="move-position">Position ${move.position}</span>
            `;
            this.moveHistoryDiv.appendChild(moveItem);
        });
        
        // Scroll to bottom
        this.moveHistoryDiv.scrollTop = this.moveHistoryDiv.scrollHeight;
    }

    showGameResult(gameState) {
        let title, message;
        
        if (gameState.winner === 'X') {
            title = '🎉 You Win!';
            message = 'Congratulations! You beat the AI!';
        } else if (gameState.winner === 'O') {
            title = '🤖 AI Wins!';
            message = 'The AI won this time. Try again!';
        } else if (gameState.isDraw) {
            title = '🤝 Draw!';
            message = "It's a tie! Well played!";
        }
        
        this.resultTitle.textContent = title;
        this.resultMessage.textContent = message;
        this.resultModal.classList.add('show');
    }

    closeModalAndNewGame() {
        this.resultModal.classList.remove('show');
        this.startNewGame();
    }
}

// Initialize the game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new TicTacToeGame();
});
