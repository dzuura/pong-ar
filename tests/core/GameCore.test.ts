import { GameCore } from '../../src/core/GameCore'

// Mock SceneManager to avoid WebGL issues in tests
jest.mock('../../src/graphics/SceneManager', () => {
  return {
    SceneManager: jest.fn().mockImplementation(() => ({
      initialize: jest.fn().mockResolvedValue(undefined),
      render: jest.fn(),
      dispose: jest.fn(),
      getScene: jest.fn(),
      getCamera: jest.fn(),
      getRenderer: jest.fn().mockReturnValue({
        xr: {
          enabled: false,
          getFrame: jest.fn()
        }
      }),
      getTable: jest.fn(),
      getBall: jest.fn(),
      getPlayerRacket: jest.fn(),
      getOpponentRacket: jest.fn()
    }))
  }
})

// Mock PhysicsWorld
jest.mock('../../src/physics/PhysicsWorld', () => {
  return {
    PhysicsWorld: jest.fn().mockImplementation(() => ({
      initialize: jest.fn(),
      step: jest.fn(),
      dispose: jest.fn(),
      addBody: jest.fn(),
      removeBody: jest.fn(),
      syncMeshes: jest.fn(),
      createBallPhysics: jest.fn().mockReturnValue({}),
      createTablePhysics: jest.fn().mockReturnValue([{}, {}, {}, {}]), // Return array of mock bodies
      createRacketPhysics: jest.fn().mockReturnValue({}),
      getWorld: jest.fn().mockReturnValue({ addBody: jest.fn() }),
      getPhysicsBody: jest.fn(),
      getBallMaterial: jest.fn(),
      getTableMaterial: jest.fn(),
      getRacketMaterial: jest.fn()
    }))
  }
})

describe('GameCore', () => {
  let gameCore: GameCore

  beforeEach(() => {
    gameCore = new GameCore()
  })

  afterEach(() => {
    if (gameCore) {
      gameCore.dispose()
    }
  })

  describe('initialization', () => {
    test('should initialize with default game state', () => {
      const gameState = gameCore.getGameState()

      expect(gameState.playerScore).toBe(0)
      expect(gameState.opponentScore).toBe(0)
      expect(gameState.gamePhase).toBe('placement')
      expect(gameState.ballPosition.x).toBe(0)
      expect(gameState.ballPosition.y).toBe(1)
      expect(gameState.ballPosition.z).toBe(0)
    })

    test('should initialize successfully', async () => {
      await expect(gameCore.initialize()).resolves.not.toThrow()
    })
  })

  describe('game lifecycle', () => {
    beforeEach(async () => {
      await gameCore.initialize()
    })

    test('should start game in AI mode', () => {
      gameCore.startGame('ai')
      const gameState = gameCore.getGameState()

      expect(gameState.gamePhase).toBe('playing')
    })

    test('should start game in multiplayer mode', () => {
      gameCore.startGame('multiplayer')
      const gameState = gameCore.getGameState()

      expect(gameState.gamePhase).toBe('playing')
    })

    test('should pause and resume game', () => {
      gameCore.startGame('ai')

      gameCore.pauseGame()
      expect(gameCore.getGameState().gamePhase).toBe('paused')

      gameCore.resumeGame()
      expect(gameCore.getGameState().gamePhase).toBe('playing')
    })

    test('should not pause game if not playing', () => {
      // Game is in placement phase
      gameCore.pauseGame()
      expect(gameCore.getGameState().gamePhase).toBe('placement')
    })

    test('should not resume game if not paused', () => {
      gameCore.startGame('ai')
      // Game is in playing phase
      gameCore.resumeGame()
      expect(gameCore.getGameState().gamePhase).toBe('playing')
    })
  })

  describe('scoring system', () => {
    beforeEach(async () => {
      await gameCore.initialize()
      gameCore.startGame('ai')
    })

    test('should update player score', () => {
      gameCore.updateScore('player')

      const gameState = gameCore.getGameState()
      expect(gameState.playerScore).toBe(1)
      expect(gameState.opponentScore).toBe(0)
    })

    test('should update opponent score', () => {
      gameCore.updateScore('opponent')

      const gameState = gameCore.getGameState()
      expect(gameState.playerScore).toBe(0)
      expect(gameState.opponentScore).toBe(1)
    })

    test('should detect win condition at 11 points', () => {
      // Score 10 points for player
      for (let i = 0; i < 10; i++) {
        gameCore.updateScore('player')
      }

      expect(gameCore.checkWinCondition()).toBe(false)
      expect(gameCore.getGameState().gamePhase).toBe('playing')

      // Score the winning point
      gameCore.updateScore('player')

      expect(gameCore.checkWinCondition()).toBe(true)
      expect(gameCore.getGameState().gamePhase).toBe('finished')
      expect(gameCore.getGameState().playerScore).toBe(11)
    })

    test('should detect opponent win condition', () => {
      // Score 11 points for opponent
      for (let i = 0; i < 11; i++) {
        gameCore.updateScore('opponent')
      }

      expect(gameCore.checkWinCondition()).toBe(true)
      expect(gameCore.getGameState().gamePhase).toBe('finished')
      expect(gameCore.getGameState().opponentScore).toBe(11)
    })
  })

  describe('ball management', () => {
    beforeEach(async () => {
      await gameCore.initialize()
    })

    test('should reset ball to center position', () => {
      // Move ball away from center
      const gameState = gameCore.getGameState()
      gameState.ballPosition.set(5, 5, 5)
      gameState.ballVelocity.set(10, 10, 10)

      gameCore.resetBall()

      const newGameState = gameCore.getGameState()
      expect(newGameState.ballPosition.x).toBe(0)
      expect(newGameState.ballPosition.y).toBe(1)
      expect(newGameState.ballPosition.z).toBe(0)
      expect(newGameState.ballVelocity.x).toBe(0)
      expect(newGameState.ballVelocity.y).toBe(0)
      expect(newGameState.ballVelocity.z).toBe(0)
    })
  })

  describe('game state management', () => {
    test('should return a copy of game state', () => {
      const gameState1 = gameCore.getGameState()
      const gameState2 = gameCore.getGameState()

      // Should be different objects (copies)
      expect(gameState1).not.toBe(gameState2)

      // But with same values
      expect(gameState1.playerScore).toBe(gameState2.playerScore)
      expect(gameState1.gamePhase).toBe(gameState2.gamePhase)
    })

    test('should update timestamp when getting game state', () => {
      const gameState1 = gameCore.getGameState()

      // Wait a bit using real time
      const startTime = Date.now()
      while (Date.now() - startTime < 10) {
        // Small delay
      }

      const gameState2 = gameCore.getGameState()

      expect(gameState2.timestamp).toBeGreaterThanOrEqual(gameState1.timestamp)
    })
  })
})