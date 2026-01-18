import * as THREE from 'three'
import { PhysicsWorld } from '../physics/PhysicsWorld'
import { SceneManager } from '../graphics/SceneManager'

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
    }

    async initialize(): Promise<void> {
        console.log('🎮 Initializing Game Core...')

        // Initialize graphics
        await this.sceneManager.initialize()

        // Initialize physics
        this.physicsWorld.initialize()

        // Connect physics with visual objects
        this.setupPhysicsObjects()

        // Start render loop
        this.startRenderLoop()

        console.log('✅ Game Core initialized')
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
}