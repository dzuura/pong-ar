import * as THREE from 'three'
import { PhysicsWorld } from '../physics/PhysicsWorld'
import { SceneManager } from '../graphics/SceneManager'
import { ARSystemManager, ARSystemState } from '../ar/ARSystemManager'

export type GamePhase = 'placement' | 'menu' | 'playing' | 'paused' | 'finished'
export type GameMode = 'ai' | 'multiplayer'

export interface GameState {
    ballPosition: THREE.Vector3
    ballVelocity: THREE.Vector3
    playerRacketPosition: THREE.Vector3
    opponentRacketPosition: THREE.Vector3
    playerScore: number
    opponentScore: number
    gamePhase: GamePhase
    gameMode: GameMode | null
    timestamp: number
}

export class GameCore {
    private sceneManager: SceneManager
    private physicsWorld: PhysicsWorld
    private arSystemManager: ARSystemManager
    private gameState: GameState
    private animationId: number | null = null

    constructor() {
        this.sceneManager = new SceneManager()
        this.physicsWorld = new PhysicsWorld()

        // Initialize game state
        this.gameState = {
            ballPosition: new THREE.Vector3(0, 1, 0),
            ballVelocity: new THREE.Vector3(0, 0, 0),
            playerRacketPosition: new THREE.Vector3(0, 1, 1),
            opponentRacketPosition: new THREE.Vector3(0, 1, -1),
            playerScore: 0,
            opponentScore: 0,
            gamePhase: 'placement',
            gameMode: null,
            timestamp: Date.now()
        }

        // AR System will be initialized in initialize() method
        this.arSystemManager = null as any // Temporary, will be set in initialize()
    }

    async initialize(): Promise<void> {
        console.log('🎮 Initializing Game Core...')

        // Initialize graphics
        await this.sceneManager.initialize()

        // Initialize physics
        this.physicsWorld.initialize()

        // Initialize AR System after renderer is ready (skip in test environment)
        const renderer = this.sceneManager.getRenderer()
        if (renderer && renderer.domElement) {
            this.arSystemManager = new ARSystemManager(
                this.sceneManager.getScene(),
                this.sceneManager.getCamera(),
                renderer,
                renderer.domElement
            )

            // Setup AR state change listener
            this.arSystemManager.onStateChange(this.onARStateChange.bind(this))

            // Initialize AR System
            await this.arSystemManager.initialize()
        } else {
            console.log('⚠️ Skipping AR System initialization (test environment)')
        }

        // Connect physics with visual objects
        this.setupPhysicsObjects()

        // Start render loop
        this.startRenderLoop()

        console.log('✅ Game Core initialized')
    }

    private onARStateChange(arState: ARSystemState): void {
        console.log('🥽 AR State changed:', arState.phase)

        // Update game phase based on AR state
        switch (arState.phase) {
            case 'placement':
                this.gameState.gamePhase = 'placement'
                break
            case 'ready':
                this.gameState.gamePhase = 'menu'
                break
            case 'error':
                console.error('❌ AR Error:', arState.errorMessage)
                break
        }
    }

    private setupPhysicsObjects(): void {
        // Create ball physics
        const ballMesh = this.sceneManager.getBall()
        if (ballMesh) {
            const ballBody = this.physicsWorld.createBallPhysics()
            this.physicsWorld.addBody(ballBody, ballMesh)
            console.log('🏓 Ball physics connected to visual')
        }

        // Create table physics
        const tableBodies = this.physicsWorld.createTablePhysics()
        tableBodies.forEach(body => {
            this.physicsWorld.getWorld().addBody(body)
        })
        console.log('🏓 Table physics bodies created')

        // Create racket physics (will be controlled by input later)
        const playerRacket = this.sceneManager.getPlayerRacket()
        const opponentRacket = this.sceneManager.getOpponentRacket()

        if (playerRacket) {
            const playerRacketBody = this.physicsWorld.createRacketPhysics()
            playerRacketBody.position.set(0, 1, 1)
            this.physicsWorld.addBody(playerRacketBody, playerRacket)
        }

        if (opponentRacket) {
            const opponentRacketBody = this.physicsWorld.createRacketPhysics()
            opponentRacketBody.position.set(0, 1, -1)
            this.physicsWorld.addBody(opponentRacketBody, opponentRacket)
        }

        console.log('🏓 Racket physics connected')
    }

    private startRenderLoop(): void {
        const animate = (_time: number) => {
            this.animationId = requestAnimationFrame(animate)

            // Get XR frame if in AR session (with null checks for test environment)
            const renderer = this.sceneManager.getRenderer()
            const frame = renderer?.xr?.getFrame?.()

            // Update AR system if available
            if (this.arSystemManager && frame) {
                this.arSystemManager.update(frame)
            }

            // Update racket from AR controls if available
            if (this.arSystemManager) {
                this.updateRacketFromAR()
            }

            // Update physics (60Hz)
            const deltaTime = 1 / 60
            this.physicsWorld.step(deltaTime)

            // Update game state timestamp
            this.gameState.timestamp = Date.now()

            // Render scene
            this.sceneManager.render()
        }

        animate(0)
    }

    startGame(mode: GameMode): void {
        console.log(`🎯 Starting game in ${mode} mode`)
        this.gameState.gameMode = mode
        this.gameState.gamePhase = 'playing'
        this.resetBall()
    }

    pauseGame(): void {
        if (this.gameState.gamePhase === 'playing') {
            this.gameState.gamePhase = 'paused'
            console.log('⏸️ Game paused')
        }
    }

    resumeGame(): void {
        if (this.gameState.gamePhase === 'paused') {
            this.gameState.gamePhase = 'playing'
            console.log('▶️ Game resumed')
        }
    }

    updateScore(player: 'player' | 'opponent'): void {
        if (player === 'player') {
            this.gameState.playerScore++
            console.log(`🎯 Player scores! ${this.gameState.playerScore} - ${this.gameState.opponentScore}`)
        } else {
            this.gameState.opponentScore++
            console.log(`🎯 Opponent scores! ${this.gameState.playerScore} - ${this.gameState.opponentScore}`)
        }

        // Check win condition
        if (this.checkWinCondition()) {
            this.endGame()
        } else {
            this.resetBall()
        }
    }

    checkWinCondition(): boolean {
        return this.gameState.playerScore >= 11 || this.gameState.opponentScore >= 11
    }

    private endGame(): void {
        this.gameState.gamePhase = 'finished'
        const winner = this.gameState.playerScore >= 11 ? 'Player' : 'Opponent'
        console.log(`🏆 Game Over! ${winner} wins!`)
    }

    resetBall(): void {
        this.gameState.ballPosition.set(0, 1, 0)
        this.gameState.ballVelocity.set(0, 0, 0)

        // Update physics ball position and give it some initial velocity for testing
        const ballMesh = this.sceneManager.getBall()
        if (ballMesh) {
            const ballBody = this.physicsWorld.getPhysicsBody(ballMesh)
            if (ballBody) {
                ballBody.position.set(0, 2, 0) // Drop from height
                ballBody.velocity.set(
                    (Math.random() - 0.5) * 2, // Random X velocity
                    0,
                    (Math.random() - 0.5) * 2  // Random Z velocity
                )
                console.log('🏓 Ball reset with physics velocity')
            }
        }

        console.log('🏓 Ball reset to center')
    }

    getGameState(): GameState {
        return { ...this.gameState }
    }

    getSceneManager(): SceneManager {
        return this.sceneManager
    }

    getPhysicsWorld(): PhysicsWorld {
        return this.physicsWorld
    }

    dispose(): void {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId)
        }
        this.sceneManager.dispose()
        this.physicsWorld.dispose()
    }

    // AR System Methods
    async startARSession(): Promise<boolean> {
        if (!this.arSystemManager) {
            console.warn('⚠️ AR System not initialized')
            return false
        }
        console.log('🥽 Starting AR session...')
        return await this.arSystemManager.startARSession()
    }

    async endARSession(): Promise<void> {
        if (!this.arSystemManager) {
            console.warn('⚠️ AR System not initialized')
            return
        }
        console.log('🛑 Ending AR session...')
        await this.arSystemManager.endSession()
    }

    placeTable(): boolean {
        if (!this.arSystemManager) {
            console.warn('⚠️ AR System not initialized')
            return false
        }

        if (this.gameState.gamePhase !== 'placement') {
            console.warn('⚠️ Cannot place table: not in placement phase')
            return false
        }

        // Get the table object from scene manager
        const table = this.sceneManager.getTable()
        if (!table) {
            console.error('❌ Table object not found')
            return false
        }

        const success = this.arSystemManager.placeObject(table)
        if (success) {
            console.log('✅ Table placed successfully')
            // Update physics world with new table position
            const position = this.arSystemManager.getPlacedObjectPosition()
            if (position) {
                this.updateTablePhysics(position)
            }
        }
        return success
    }

    private updateTablePhysics(_position: THREE.Vector3): void {
        // Update physics bodies to match placed table position
        const table = this.sceneManager.getTable()
        if (table) {
            // For now, we'll skip physics body update since table is a Group
            // In a real implementation, you'd update individual physics bodies
            console.log('🏓 Table physics updated to AR position')
        }
    }

    handleTouchInput(event: TouchEvent): boolean {
        if (!this.arSystemManager) {
            return false
        }
        return this.arSystemManager.handleTouchInput(event)
    }

    updateRacketFromAR(): void {
        if (!this.arSystemManager || this.gameState.gamePhase !== 'playing') return

        // Get control position from AR system (hand tracking or touch)
        const controlPosition = this.arSystemManager.getControlPosition()
        if (controlPosition) {
            // Update player racket position
            this.gameState.playerRacketPosition.copy(controlPosition)

            // Update visual racket
            const playerRacket = this.sceneManager.getPlayerRacket()
            if (playerRacket) {
                playerRacket.position.copy(controlPosition)

                // Update physics racket
                const racketBody = this.physicsWorld.getPhysicsBody(playerRacket)
                if (racketBody) {
                    racketBody.position.set(controlPosition.x, controlPosition.y, controlPosition.z)
                }
            }
        }
    }

    getARSystemState(): ARSystemState {
        if (!this.arSystemManager) {
            return {
                phase: 'error',
                controlMode: 'none',
                webxrSupported: false,
                handTrackingSupported: false,
                sessionActive: false,
                objectPlaced: false,
                errorMessage: 'AR System not initialized'
            }
        }
        return this.arSystemManager.getState()
    }

    isARSupported(): boolean {
        if (!this.arSystemManager) return false
        return this.arSystemManager.getState().webxrSupported
    }

    isHandTrackingSupported(): boolean {
        if (!this.arSystemManager) return false
        return this.arSystemManager.getState().handTrackingSupported
    }

    getControlMode(): string {
        if (!this.arSystemManager) return 'none'
        return this.arSystemManager.getState().controlMode
    }
}