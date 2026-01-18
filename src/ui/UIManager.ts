export class UIManager {
    private uiOverlay: HTMLElement | null = null

    constructor() {
        this.uiOverlay = document.getElementById('ui-overlay')
    }

    async initialize(): Promise<void> {
        console.log('🎨 Initializing UI Manager...')

        if (!this.uiOverlay) {
            throw new Error('UI overlay element not found')
        }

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

        startButton.addEventListener('click', () => {
            console.log('🚀 Start AR button clicked')
            // TODO: Implement AR initialization
            this.showMessage('AR functionality will be implemented in Phase 2')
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

    dispose(): void {
        if (this.uiOverlay) {
            this.uiOverlay.innerHTML = ''
        }
        console.log('🗑️ UI Manager disposed')
    }
}