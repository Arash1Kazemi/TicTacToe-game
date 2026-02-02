class TicTacToeGame {
    constructor() {
        this.API_BASE = '/api/game';
        this.currentAlgorithm = 'minimax';
        this.currentMode = 'human-first'; // 'human-first', 'ai-first', 'ai-vs-ai'
        this.moveHistory = [];
        this.isProcessing = false;
        this.aiVsAiInterval = null;
        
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
        
        // Mode buttons
        this.humanFirstBtn = document.getElementById('human-first-btn');
        this.aiFirstBtn = document.getElementById('ai-first-btn');
        this.aiVsAiBtn = document.getElementById('ai-vs-ai-btn');
        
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
        
        this.humanFirstBtn.addEventListener('click', () => this.selectMode('human-first'));
        this.aiFirstBtn.addEventListener('click', () => this.selectMode('ai-first'));
        this.aiVsAiBtn.addEventListener('click', () => this.selectMode('ai-vs-ai'));
    }

    async selectMode(mode) {
        this.currentMode = mode;
        
        // Update UI
        this.humanFirstBtn.classList.toggle('active', mode === 'human-first');
        this.aiFirstBtn.classList.toggle('active', mode === 'ai-first');
        this.aiVsAiBtn.classList.toggle('active', mode === 'ai-vs-ai');
        
        // Restart game with new mode
        this.startNewGame();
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
        // Stop any ongoing AI vs AI game
        if (this.aiVsAiInterval) {
            clearInterval(this.aiVsAiInterval);
            this.aiVsAiInterval = null;
        }
        
        this.moveHistory = [];
        this.updateMoveHistory();
        this.resetMetrics();
        
        // Determine starting player based on mode
        let startingPlayer = 'X'; // Default: human starts
        if (this.currentMode === 'ai-first') {
            startingPlayer = 'O'; // AI starts
        } else if (this.currentMode === 'ai-vs-ai') {
            startingPlayer = 'X'; // AI X starts in AI vs AI
        }
        
        try {
            const response = await fetch(`${this.API_BASE}/new`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    algorithm: this.currentAlgorithm,
                    startingPlayer: startingPlayer
                })
            });
            
            const data = await response.json();
            this.updateBoard(data);
            this.isProcessing = false;
            
            // Handle different game modes
            if (this.currentMode === 'ai-first') {
                this.turnText.textContent = 'AI Thinking...';
                await new Promise(resolve => setTimeout(resolve, 500));
                await this.makeAIMoveAndUpdate();
                this.turnText.textContent = 'Your Turn';
            } else if (this.currentMode === 'ai-vs-ai') {
                this.turnText.textContent = 'AI vs AI - Watch the Battle!';
                this.startAiVsAi();
            } else {
                this.turnText.textContent = 'Your Turn';
            }
        } catch (error) {
            console.error('Error starting new game:', error);
        }
    }

    async startAiVsAi() {
        this.isProcessing = true;
        
        const playAiMove = async () => {
            try {
                const stateResponse = await fetch(`${this.API_BASE}/state`);
                const state = await stateResponse.json();
                
                if (state.gameOver) {
                    clearInterval(this.aiVsAiInterval);
                    this.aiVsAiInterval = null;
                    this.showGameResult(state);
                    this.isProcessing = false;
                    return;
                }
                
                const aiResponse = await fetch(`${this.API_BASE}/move/ai`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' }
                });
                
                const aiData = await aiResponse.json();
                
                if (aiData.success) {
                    this.updateBoard(aiData.gameState);
                    this.updateMetrics(aiData.aiMove);
                    this.addMoveToHistory(`AI (${aiData.gameState.currentPlayer === 'X' ? 'O' : 'X'})`, aiData.aiMove.position);
                    
                    if (aiData.gameState.gameOver) {
                        clearInterval(this.aiVsAiInterval);
                        this.aiVsAiInterval = null;
                        this.showGameResult(aiData.gameState);
                        this.isProcessing = false;
                    }
                }
            } catch (error) {
                console.error('Error in AI vs AI:', error);
                clearInterval(this.aiVsAiInterval);
                this.aiVsAiInterval = null;
                this.isProcessing = false;
            }
        };
        
        // Play a move every 1.5 seconds
        this.aiVsAiInterval = setInterval(playAiMove, 1500);
    }

    async handleCellClick(event) {
        // Don't allow clicks in AI vs AI mode
        if (this.currentMode === 'ai-vs-ai') return;
        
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
            this.addMoveToHistory('Human', position);
            
            // Check if game is over
            if (humanData.gameState.gameOver) {
                this.showGameResult(humanData.gameState);
                this.isProcessing = false;
                return;
            }
            
            // AI's turn
            await this.makeAIMoveAndUpdate();
            
            this.isProcessing = false;
            
        } catch (error) {
            console.error('Error during game:', error);
            this.isProcessing = false;
        }
    }

    async makeAIMoveAndUpdate() {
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
            return;
        }
        
        this.updateBoard(aiData.gameState);
        this.updateMetrics(aiData.aiMove);
        this.addMoveToHistory('AI', aiData.aiMove.position);
        
        // Check if game is over
        if (aiData.gameState.gameOver) {
            this.showGameResult(aiData.gameState);
        } else {
            this.turnText.textContent = 'Your Turn';
        }
    }

    updateBoard(gameState) {
        // Clear all cells first
        this.cells.forEach((cell, index) => {
            const newValue = gameState.board[index];
            const currentValue = cell.textContent;
            
            // If cell changed from filled to empty, animate removal
            if (currentValue && !newValue) {
                cell.classList.add('removing');
                setTimeout(() => {
                    cell.textContent = '';
                    cell.className = 'cell';
                }, 200);
            }
            // If cell is newly filled
            else if (newValue && !currentValue) {
                cell.textContent = newValue;
                cell.classList.add('filled', newValue.toLowerCase());
            }
            // If cell stayed the same and is filled
            else if (newValue && currentValue === newValue) {
                // Keep it as is
                if (!cell.classList.contains('filled')) {
                    cell.classList.add('filled', newValue.toLowerCase());
                }
            }
            // If cell is empty and was empty
            else if (!newValue && !currentValue) {
                cell.className = 'cell';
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
        
        if (this.currentMode === 'ai-vs-ai') {
            // AI vs AI mode - show which AI won
            if (gameState.winner === 'X') {
                title = ' AI 1 Wins!';
                message = 'AI playing as X won the game!';
            } else if (gameState.winner === 'O') {
                title = ' AI 2 Wins!';
                message = 'AI playing as O won the game!';
            }
        } else {
            // Human vs AI mode
            if (gameState.winner === 'X') {
                if (this.currentMode === 'human-first') {
                    title = ' You Win!';
                    message = 'Congratulations! You beat the AI!';
                } else {
                    title = ' AI Wins!';
                    message = 'The AI won this time. Try again!';
                }
            } else if (gameState.winner === 'O') {
                if (this.currentMode === 'human-first') {
                    title = ' AI Wins!';
                    message = 'The AI won this time. Try again!';
                } else {
                    title = ' You Win!';
                    message = 'Congratulations! You beat the AI!';
                }
            }
        }
        
        if (gameState.isDraw) {
            title = ' Draw!';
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
