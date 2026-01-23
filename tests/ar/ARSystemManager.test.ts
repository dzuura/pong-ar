import { ARSystemManager } from '../../src/ar/ARSystemManager'
import * as THREE from 'three'

describe('ARSystemManager', () => {
    let arSystemManager: ARSystemManager
    let mockScene: THREE.Scene
    let mockCamera: THREE.Camera
    let mockRenderer: THREE.WebGLRenderer
    let mockCanvas: HTMLCanvasElement

    beforeEach(() => {
        // Create mock objects
        mockScene = new THREE.Scene()
        mockCamera = new THREE.PerspectiveCamera()
        mockRenderer = {
            xr: {
                enabled: false,
                setSession: jest.fn(),
                getFrame: jest.fn()
            },
            domElement: document.createElement('canvas')
        } as any
        mockCanvas = document.createElement('canvas')

        arSystemManager = new ARSystemManager(mockScene, mockCamera, mockRenderer, mockCanvas)
    })

    describe('initialization', () => {
        it('should initialize successfully', async () => {
            await arSystemManager.initialize()

            const state = arSystemManager.getState()
            expect(state.phase).toBe('initialization')
        })

        it('should handle WebXR not supported', async () => {
            // Mock WebXR not supported
            Object.defineProperty(navigator, 'xr', {
                value: undefined,
                writable: true
            })

            await arSystemManager.initialize()

            const state = arSystemManager.getState()
            expect(state.phase).toBe('error')
            expect(state.webxrSupported).toBe(false)
        })
    })

    describe('control modes', () => {
        it('should use hand tracking when supported', async () => {
            // Mock hand tracking support
            const mockNavigatorXR = {
                isSessionSupported: jest.fn().mockResolvedValue(true),
                requestSession: jest.fn().mockResolvedValue({
                    end: jest.fn(),
                    inputSources: [{ hand: {} }]
                })
            }
            Object.defineProperty(navigator, 'xr', {
                value: mockNavigatorXR,
                writable: true
            })

            await arSystemManager.initialize()

            const state = arSystemManager.getState()
            expect(state.controlMode).toBe('hand-tracking')
        })

        it('should fallback to touch controls', async () => {
            // Mock WebXR supported but no hand tracking
            const mockNavigatorXR = {
                isSessionSupported: jest.fn().mockResolvedValue(true),
                requestSession: jest.fn().mockResolvedValue({
                    end: jest.fn(),
                    inputSources: []
                })
            }
            Object.defineProperty(navigator, 'xr', {
                value: mockNavigatorXR,
                writable: true
            })

            await arSystemManager.initialize()

            const state = arSystemManager.getState()
            expect(state.controlMode).toBe('touch')
        })
    })

    describe('object placement', () => {
        it('should place object successfully', () => {
            const testObject = new THREE.Mesh()

            // Set system to placement phase
            arSystemManager['state'].phase = 'placement'

            // Mock placement manager
            const mockPlacementManager = {
                placeObject: jest.fn().mockReturnValue(true),
                getPlacedPosition: jest.fn().mockReturnValue(new THREE.Vector3(1, 0, 1)),
                getPlacedRotation: jest.fn().mockReturnValue(new THREE.Euler())
            }
            arSystemManager['placementManager'] = mockPlacementManager as any

            const success = arSystemManager.placeObject(testObject)

            expect(success).toBe(true)
            expect(mockPlacementManager.placeObject).toHaveBeenCalledWith(testObject)
        })

        it('should fail to place object when not in placement phase', () => {
            const testObject = new THREE.Mesh()

            // Set system to wrong phase
            arSystemManager['state'].phase = 'ready'

            const success = arSystemManager.placeObject(testObject)

            expect(success).toBe(false)
        })
    })

    describe('control position', () => {
        it('should get hand tracking position', () => {
            arSystemManager['state'].controlMode = 'hand-tracking'

            const mockHandTrackingManager = {
                getActiveHandPosition: jest.fn().mockReturnValue(new THREE.Vector3(1, 2, 3))
            }
            arSystemManager['handTrackingManager'] = mockHandTrackingManager as any

            const position = arSystemManager.getControlPosition()

            expect(position).toEqual(new THREE.Vector3(1, 2, 3))
        })

        it('should get touch control position', () => {
            arSystemManager['state'].controlMode = 'touch'

            const mockTouchControlManager = {
                getWorldPosition: jest.fn().mockReturnValue(new THREE.Vector3(4, 5, 6))
            }
            arSystemManager['touchControlManager'] = mockTouchControlManager as any

            const position = arSystemManager.getControlPosition()

            expect(position).toEqual(new THREE.Vector3(4, 5, 6))
        })

        it('should return null for no control mode', () => {
            arSystemManager['state'].controlMode = 'none'

            const position = arSystemManager.getControlPosition()

            expect(position).toBeNull()
        })
    })

    describe('state management', () => {
        it('should notify state changes', () => {
            const mockCallback = jest.fn()
            arSystemManager.onStateChange(mockCallback)

            // Trigger state change
            arSystemManager['state'].phase = 'ready'
            arSystemManager['notifyStateChange']()

            expect(mockCallback).toHaveBeenCalledWith(
                expect.objectContaining({ phase: 'ready' })
            )
        })

        it('should return current state', () => {
            const state = arSystemManager.getState()

            expect(state).toHaveProperty('phase')
            expect(state).toHaveProperty('controlMode')
            expect(state).toHaveProperty('webxrSupported')
            expect(state).toHaveProperty('handTrackingSupported')
        })
    })
})