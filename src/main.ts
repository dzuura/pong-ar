import { GameCore } from './core/GameCore'
import { UIManager } from './ui/UIManager'

class App {
    private gameCore: GameCore
    private uiManager: UIManager

    constructor() {
        this.gameCore = new GameCore()
        this.uiManager = new UIManager()
    }

    async initialize(): Promise<void> {
        try {
            console.log('🎮 Initializing Web AR Ping Pong...')

            // Initialize core systems
            await this.gameCore.initialize()
            await this.uiManager.initialize(this.gameCore)

            // Hide loading screen
            const loadingElement = document.getElementById('loading')
            if (loadingElement) {
                loadingElement.style.display = 'none'
            }

            console.log('✅ Web AR Ping Pong initialized successfully!')

        } catch (error) {
            console.error('❌ Failed to initialize Web AR Ping Pong:', error)
            this.showError('Failed to initialize the game. Please refresh and try again.')
        }
    }

    private showError(message: string): void {
        const loadingElement = document.getElementById('loading')
        if (loadingElement) {
            loadingElement.innerHTML = `
        <h2>Error</h2>
        <p>${message}</p>
        <button onclick="location.reload()" class="ui-element" style="
          padding: 10px 20px;
          background: #ff4444;
          color: white;
          border: none;
          border-radius: 5px;
          cursor: pointer;
          margin-top: 20px;
        ">Refresh Page</button>
      `
        }
    }
}

// Initialize the application
const app = new App()
app.initialize()