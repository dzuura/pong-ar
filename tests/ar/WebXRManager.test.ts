import { WebXRManager } from '../../src/ar/WebXRManager'
import * as THREE from 'three'

// Mock WebXR APIs
const mockXRSession = {
    end: jest.fn().mockResolvedValue(undefined),
    requestReferenceSpace: jest.fn().mockResolvedValue({}),
    requestHitTestSource: jest.fn().mockResolvedValue({}),
    inputSources: [],
    addEventListener: jest.fn(),
    removeEventListener: jest.fn()
}

const mockNavigatorXR = {
    isSessionSupported: jest.fn(),
    requestSession: jest.fn()
}

// Setup global mocks
Object.defineProperty(navigator, 'xr', {
    value: mockNavigatorXR,
    writable: true
})

describe('WebXRManager', () => {
    let webxrManager: WebXRManager
    let mockRenderer: THREE.WebGLRenderer

    beforeEach(() => {
        // Create mock renderer
        mockRenderer = {
            xr: {
                enabled: false,
                setSession: jest.fn(),
                getFrame: jest.fn()
            }
        } as any

        webxrManager = new WebXRManager(mockRenderer)

        // Reset mocks
        jest.clearAllMocks()
    })

    describe('initialization', () => {
        it('should initialize with WebXR support', async () => {
            mockNavigatorXR.isSessionSupported.mockResolvedValue(true)

            await webxrManager.initialize()

            expect(mockNavigatorXR.isSessionSupported).toHaveBeenCalledWith('immersive-ar')
            expect(webxrManager.isARSupported()).toBe(true)
        })

        it('should handle WebXR not supported', async () => {
            mockNavigatorXR.isSessionSupported.mockResolvedValue(false)

            await webxrManager.initialize()

            expect(webxrManager.isARSupported()).toBe(false)
        })

        it('should handle missing navigator.xr', async () => {
            Object.defineProperty(navigator, 'xr', {
                value: undefined,
                writable: true
            })

            await webxrManager.initialize()

            expect(webxrManager.isARSupported()).toBe(false)
        })
    })

    describe('AR session management', () => {
        beforeEach(async () => {
            mockNavigatorXR.isSessionSupported.mockResolvedValue(true)
            await webxrManager.initialize()
        })

        it('should start AR session successfully', async () => {
            mockNavigatorXR.requestSession.mockResolvedValue(mockXRSession)

            const success = await webxrManager.startARSession()

            expect(success).toBe(true)
            expect(mockNavigatorXR.requestSession).toHaveBeenCalledWith('immersive-ar', {
                requiredFeatures: ['local'],
                optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking', 'hit-test']
            })
            expect(mockRenderer.xr.enabled).toBe(true)
            expect(webxrManager.isSessionActive()).toBe(true)
        })

        it('should handle AR session start failure', async () => {
            mockNavigatorXR.requestSession.mockRejectedValue(new Error('Session failed'))

            const success = await webxrManager.startARSession()

            expect(success).toBe(false)
            expect(webxrManager.isSessionActive()).toBe(false)
        })

        it('should end AR session', async () => {
            mockNavigatorXR.requestSession.mockResolvedValue(mockXRSession)
            await webxrManager.startARSession()

            await webxrManager.endSession()

            expect(mockXRSession.end).toHaveBeenCalled()
        })
    })

    describe('capabilities detection', () => {
        it('should detect hand tracking support', async () => {
            mockNavigatorXR.isSessionSupported.mockResolvedValue(true)

            // Mock hand tracking session
            const handTrackingSession = {
                ...mockXRSession,
                inputSources: [{ hand: {} }]
            }
            mockNavigatorXR.requestSession.mockResolvedValue(handTrackingSession)

            await webxrManager.initialize()

            expect(webxrManager.isHandTrackingSupported()).toBe(true)
        })

        it('should handle no hand tracking support', async () => {
            mockNavigatorXR.isSessionSupported.mockResolvedValue(true)
            mockNavigatorXR.requestSession.mockResolvedValue(mockXRSession)

            await webxrManager.initialize()

            expect(webxrManager.isHandTrackingSupported()).toBe(false)
        })
    })

    describe('hit testing', () => {
        beforeEach(async () => {
            mockNavigatorXR.isSessionSupported.mockResolvedValue(true)
            mockNavigatorXR.requestSession.mockResolvedValue(mockXRSession)
            await webxrManager.initialize()
            await webxrManager.startARSession()
        })

        it('should perform hit test', () => {
            const mockFrame = {
                getHitTestResults: jest.fn().mockReturnValue([])
            } as any

            const results = webxrManager.performHitTest(mockFrame)

            expect(results).toEqual([])
        })

        it('should handle hit test errors', () => {
            const mockFrame = {
                getHitTestResults: jest.fn().mockImplementation(() => {
                    throw new Error('Hit test failed')
                })
            } as any

            const results = webxrManager.performHitTest(mockFrame)

            expect(results).toEqual([])
        })
    })

    describe('state management', () => {
        it('should return correct initial state', () => {
            const state = webxrManager.getState()

            expect(state).toEqual({
                isSupported: false,
                isSessionActive: false,
                capabilities: [],
                handTrackingSupported: false,
                hitTestSupported: false
            })
        })

        it('should update state after initialization', async () => {
            mockNavigatorXR.isSessionSupported.mockResolvedValue(true)
            await webxrManager.initialize()

            const state = webxrManager.getState()

            expect(state.isSupported).toBe(true)
            expect(state.capabilities).toContain('immersive-ar')
        })
    })
})