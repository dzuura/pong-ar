import { GameCore } from '../core/GameCore'

export class UIManager {
    private uiOverlay: HTMLElement | null = null
    private gameCore: GameCore | null = null

    constructor() {
        this.uiOverlay = document.getElementById('ui-overlay')
    }

    async initialize(gameCore?: GameCore): Promise<void> {
        console.log('🎨 Initializing UI Manager...')

        if (!this.uiOverlay) {
            throw new Error('UI overlay element not found')
        }

        // Store reference to game core
        this.gameCore = gameCore || null

        // Clear loading content
        this.uiOverlay.innerHTML = ''

        // Create basic UI structure
        this.createStartButton()

        console.log('✅ UI Manager initialized')
    }

    private createStartButton(): void {
        const startButton = document.createElement('button')
        startButton.className = 'ui-element'
        startButton.innerHTML = 'Start AR'
        startButton.style.cssText = `
      position: absolute;
      bottom: 50px;
      left: 50%;
      transform: translateX(-50%);
      padding: 15px 30px;
      font-size: 18px;
      font-weight: bold;
      background: rgba(0, 102, 204, 0.9);
      color: white;
      border: none;
      border-radius: 25px;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
      transition: all 0.3s ease;
    `

        startButton.addEventListener('mouseenter', () => {
            startButton.style.background = 'rgba(0, 102, 204, 1)'
            startButton.style.transform = 'translateX(-50%) scale(1.05)'
        })

        startButton.addEventListener('mouseleave', () => {
            startButton.style.background = 'rgba(0, 102, 204, 0.9)'
            startButton.style.transform = 'translateX(-50%) scale(1)'
        })

        startButton.addEventListener('click', async () => {
            console.log('🚀 Start AR button clicked')

            if (!this.gameCore) {
                this.showMessage('Game core not initialized', 3000)
                return
            }

            // Check WebXR support
            if (!this.gameCore.isARSupported()) {
                this.showMessage('WebXR AR not supported on this device. Using touch controls as fallback.', 5000)
                // Still allow the game to start with touch controls
            }

            try {
                // Hide start button
                startButton.style.display = 'none'

                // Show loading message
                this.showMessage('Starting AR session...', 2000)

                // Start AR session
                const success = await this.gameCore.startARSession()

                if (success) {
                    this.showMessage('AR session started! Look for surfaces to place the table.', 4000)
                    this.createPlacementUI()
                } else {
                    this.showMessage('Failed to start AR session. Using touch controls.', 4000)
                    this.createGameUI()
                }

            } catch (error) {
                console.error('❌ Error starting AR session:', error)
                this.showMessage('Error starting AR. Using touch controls.', 4000)
                this.createGameUI()
                // Show start button again
                startButton.style.display = 'block'
            }
        })

        this.uiOverlay!.appendChild(startButton)
    }

    showMessage(message: string, duration: number = 3000): void {
        const messageElement = document.createElement('div')
        messageElement.style.cssText = `
      position: absolute;
      top: 50px;
      left: 50%;
      transform: translateX(-50%);
      padding: 15px 25px;
      background: rgba(0, 0, 0, 0.8);
      color: white;
      border-radius: 10px;
      font-size: 16px;
      text-align: center;
      z-index: 1001;
      max-width: 80%;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
    `
        messageElement.textContent = message

        this.uiOverlay!.appendChild(messageElement)

        // Auto-remove after duration
        setTimeout(() => {
            if (messageElement.parentNode) {
                messageElement.parentNode.removeChild(messageElement)
            }
        }, duration)
    }

    private createPlacementUI(): void {
        const placementUI = document.createElement('div')
        placementUI.id = 'placement-ui'
        placementUI.style.cssText = `
      position: absolute;
      bottom: 50px;
      left: 50%;
      transform: translateX(-50%);
      text-align: center;
      color: white;
      z-index: 1001;
    `

        placementUI.innerHTML = `
      <div style="margin-bottom: 20px; padding: 15px; background: rgba(0, 0, 0, 0.7); border-radius: 10px;">
        <h3 style="margin: 0 0 10px 0;">Place the Ping Pong Table</h3>
        <p style="margin: 0; font-size: 14px;">Point your device at a flat surface and tap to place the table</p>
      </div>
    `

        const placeButton = document.createElement('button')
        placeButton.className = 'ui-element'
        placeButton.innerHTML = 'Place Table'
        placeButton.style.cssText = `
      padding: 15px 30px;
      font-size: 16px;
      font-weight: bold;
      background: rgba(0, 204, 102, 0.9);
      color: white;
      border: none;
      border-radius: 25px;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
      transition: all 0.3s ease;
    `

        placeButton.addEventListener('click', () => {
            if (this.gameCore) {
                const success = this.gameCore.placeTable()
                if (success) {
                    this.showMessage('Table placed! Starting game...', 2000)
                    setTimeout(() => {
                        this.createGameUI()
                        placementUI.remove()
                    }, 2000)
                } else {
                    this.showMessage('Could not place table. Try pointing at a flat surface.', 3000)
                }
            }
        })

        placementUI.appendChild(placeButton)
        this.uiOverlay!.appendChild(placementUI)
    }

    private createGameUI(): void {
        const gameUI = document.createElement('div')
        gameUI.id = 'game-ui'
        gameUI.style.cssText = `
      position: absolute;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      text-align: center;
      color: white;
      z-index: 1001;
    `

        // Game mode selection
        gameUI.innerHTML = `
      <div style="padding: 15px; background: rgba(0, 0, 0, 0.7); border-radius: 10px; margin-bottom: 20px;">
        <h3 style="margin: 0 0 15px 0;">Select Game Mode</h3>
        <button id="ai-mode-btn" class="ui-element" style="
          padding: 10px 20px;
          margin: 0 10px;
          font-size: 14px;
          background: rgba(0, 102, 204, 0.9);
          color: white;
          border: none;
          border-radius: 15px;
          cursor: pointer;
        ">VS AI</button>
        <button id="multiplayer-mode-btn" class="ui-element" style="
          padding: 10px 20px;
          margin: 0 10px;
          font-size: 14px;
          background: rgba(204, 102, 0, 0.9);
          color: white;
          border: none;
          border-radius: 15px;
          cursor: pointer;
        ">Multiplayer</button>
      </div>
      <div id="score-display" style="
        padding: 10px;
        background: rgba(0, 0, 0, 0.5);
        border-radius: 10px;
        font-size: 18px;
        font-weight: bold;
      ">
        Player: 0 - AI: 0
      </div>
    `

        // Add event listeners
        const aiButton = gameUI.querySelector('#ai-mode-btn') as HTMLButtonElement
        const multiplayerButton = gameUI.querySelector('#multiplayer-mode-btn') as HTMLButtonElement

        aiButton.addEventListener('click', () => {
            if (this.gameCore) {
                this.gameCore.startGame('ai')
                this.showMessage('Game started! Use hand gestures or touch to control your racket.', 4000)
                this.updateGameModeUI('ai')
            }
        })

        multiplayerButton.addEventListener('click', () => {
            if (this.gameCore) {
                this.gameCore.startGame('multiplayer')
                this.showMessage('Multiplayer mode selected. Waiting for opponent...', 4000)
                this.updateGameModeUI('multiplayer')
            }
        })

        this.uiOverlay!.appendChild(gameUI)

        // Start score update loop
        this.startScoreUpdates()
    }

    private updateGameModeUI(mode: 'ai' | 'multiplayer'): void {
        const aiButton = document.getElementById('ai-mode-btn') as HTMLButtonElement
        const multiplayerButton = document.getElementById('multiplayer-mode-btn') as HTMLButtonElement

        if (mode === 'ai') {
            aiButton.style.background = 'rgba(0, 204, 102, 0.9)'
            aiButton.textContent = 'Playing VS AI'
            multiplayerButton.style.display = 'none'
        } else {
            multiplayerButton.style.background = 'rgba(0, 204, 102, 0.9)'
            multiplayerButton.textContent = 'Multiplayer Active'
            aiButton.style.display = 'none'
        }
    }

    private startScoreUpdates(): void {
        const updateScore = () => {
            if (this.gameCore) {
                const gameState = this.gameCore.getGameState()
                const scoreDisplay = document.getElementById('score-display')
                if (scoreDisplay) {
                    const opponentLabel = gameState.gameMode === 'ai' ? 'AI' : 'Opponent'
                    scoreDisplay.textContent = `Player: ${gameState.playerScore} - ${opponentLabel}: ${gameState.opponentScore}`

                    // Check for game over
                    if (gameState.gamePhase === 'finished') {
                        const winner = gameState.playerScore >= 11 ? 'Player' : opponentLabel
                        this.showMessage(`Game Over! ${winner} wins!`, 5000)
                        setTimeout(() => {
                            this.createRestartUI()
                        }, 3000)
                        return // Stop score updates
                    }
                }
            }

            // Continue updating if game is active
            setTimeout(updateScore, 100)
        }

        updateScore()
    }

    private createRestartUI(): void {
        const restartButton = document.createElement('button')
        restartButton.className = 'ui-element'
        restartButton.innerHTML = 'Play Again'
        restartButton.style.cssText = `
      position: absolute;
      bottom: 50px;
      left: 50%;
      transform: translateX(-50%);
      padding: 15px 30px;
      font-size: 18px;
      font-weight: bold;
      background: rgba(0, 102, 204, 0.9);
      color: white;
      border: none;
      border-radius: 25px;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
    `

        restartButton.addEventListener('click', () => {
            // Clear UI and restart
            this.uiOverlay!.innerHTML = ''
            this.createGameUI()
        })

        this.uiOverlay!.appendChild(restartButton)
    }

    dispose(): void {
        if (this.uiOverlay) {
            this.uiOverlay.innerHTML = ''
        }
        console.log('🗑️ UI Manager disposed')
    }
}