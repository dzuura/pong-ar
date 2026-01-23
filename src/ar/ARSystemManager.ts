import * as THREE from 'three'
import { WebXRManager } from './WebXRManager'
import { ARPlacementManager } from './ARPlacementManager'
import { HandTrackingManager } from './HandTrackingManager'
import { TouchControlManager } from './TouchControlManager'

export type ARPhase = 'initialization' | 'placement' | 'ready' | 'error'
export type ControlMode = 'hand-tracking' | 'touch' | 'none'

export interface ARSystemState {
    phase: ARPhase
    controlMode: ControlMode
    webxrSupported: boolean
    handTrackingSupported: boolean
    sessionActive: boolean
    objectPlaced: boolean
    errorMessage?: string
}

export class ARSystemManager {
    // AR Components
    private webxrManager: WebXRManager
    private placementManager: ARPlacementManager
    private handTrackingManager: HandTrackingManager
    private touchControlManager: TouchControlManager

    private state: ARSystemState
    private onStateChangeCallback?: (state: ARSystemState) => void

    constructor(scene: THREE.Scene, camera: THREE.Camera, renderer: THREE.WebGLRenderer, canvas: HTMLCanvasElement) {
        // Initialize AR components
        this.webxrManager = new WebXRManager(renderer)
        this.placementManager = new ARPlacementManager(scene, camera, this.webxrManager)
        this.handTrackingManager = new HandTrackingManager(this.webxrManager)
        this.touchControlManager = new TouchControlManager(camera, canvas)

        this.state = {
            phase: 'initialization',
            controlMode: 'none',
            webxrSupported: false,
            handTrackingSupported: false,
            sessionActive: false,
            objectPlaced: false
        }
    }

    async initialize(): Promise<void> {
        console.log('🚀 Initializing AR System...')

        try {
            this.state.phase = 'initialization'
            this.notifyStateChange()

            // Initialize WebXR
            await this.webxrManager.initialize()
            this.state.webxrSupported = this.webxrManager.isARSupported()
            this.state.handTrackingSupported = this.webxrManager.isHandTrackingSupported()

            if (!this.state.webxrSupported) {
                this.state.phase = 'error'
                this.state.errorMessage = 'WebXR AR not supported in this browser'
                this.state.controlMode = 'touch'
                this.touchControlManager.enable()
                console.log('✅ Using touch controls (WebXR fallback)')
                this.notifyStateChange()
                return
            }

            // Initialize hand tracking
            this.handTrackingManager.initialize()

            // Determine control mode
            if (this.state.handTrackingSupported) {
                this.state.controlMode = 'hand-tracking'
                console.log('✅ Using hand tracking controls')
            } else {
                this.state.controlMode = 'touch'
                this.touchControlManager.enable()
                console.log('✅ Using touch controls (fallback)')
            }

            console.log('✅ AR System initialized successfully')
            this.notifyStateChange()

        } catch (error) {
            console.error('❌ Failed to initialize AR System:', error)
            this.state.phase = 'error'
            this.state.errorMessage = `Initialization failed: ${error}`
            this.notifyStateChange()
        }
    }

    async startARSession(): Promise<boolean> {
        if (!this.state.webxrSupported) {
            console.error('❌ Cannot start AR session: WebXR not supported')
            return false
        }

        try {
            const success = await this.webxrManager.startARSession()

            if (success) {
                this.state.sessionActive = true
                this.state.phase = 'placement'
                this.placementManager.startPlacementMode()

                console.log('✅ AR session started, entering placement mode')
                this.notifyStateChange()
                return true
            } else {
                this.state.phase = 'error'
                this.state.errorMessage = 'Failed to start AR session'
                this.notifyStateChange()
                return false
            }

        } catch (error) {
            console.error('❌ Error starting AR session:', error)
            this.state.phase = 'error'
            this.state.errorMessage = `AR session failed: ${error}`
            this.notifyStateChange()
            return false
        }
    }

    update(frame?: XRFrame): void {
        if (!this.state.sessionActive || !frame) return

        // Update AR components
        this.placementManager.update(frame)
        this.handTrackingManager.update(frame)

        // Check if object was placed
        if (this.state.phase === 'placement' && this.placementManager.isObjectPlaced()) {
            this.state.phase = 'ready'
            this.state.objectPlaced = true
            console.log('✅ Object placed, AR system ready for gameplay')
            this.notifyStateChange()
        }
    }

    placeObject(object: THREE.Object3D): boolean {
        if (this.state.phase !== 'placement') {
            console.warn('⚠️ Cannot place object: not in placement phase')
            return false
        }

        const success = this.placementManager.placeObject(object)
        if (success) {
            this.state.objectPlaced = true
            this.state.phase = 'ready'
            this.notifyStateChange()
        }
        return success
    }

    handleTouchInput(event: TouchEvent): boolean {
        if (this.state.controlMode !== 'touch') return false

        // Handle placement touch
        if (this.state.phase === 'placement') {
            return this.placementManager.handleTouchInput(event)
        }

        return false
    }

    getControlPosition(): THREE.Vector3 | null {
        switch (this.state.controlMode) {
            case 'hand-tracking':
                return this.handTrackingManager.getActiveHandPosition()

            case 'touch':
                return this.touchControlManager.getWorldPosition()

            default:
                return null
        }
    }

    getControlRotation(): THREE.Quaternion | null {
        switch (this.state.controlMode) {
            case 'hand-tracking':
                return this.handTrackingManager.getActiveHandRotation()

            case 'touch':
                // Touch doesn't provide rotation, return default
                return new THREE.Quaternion()

            default:
                return null
        }
    }

    isControlActive(): boolean {
        switch (this.state.controlMode) {
            case 'hand-tracking':
                return this.handTrackingManager.hasActiveHand()

            case 'touch':
                return this.touchControlManager.isActive()

            default:
                return false
        }
    }

    getPlacedObjectPosition(): THREE.Vector3 | null {
        return this.placementManager.getPlacedPosition()
    }

    getPlacedObjectRotation(): THREE.Euler | null {
        return this.placementManager.getPlacedRotation()
    }

    async endSession(): Promise<void> {
        if (this.state.sessionActive) {
            await this.webxrManager.endSession()
            this.state.sessionActive = false
            this.state.phase = 'initialization'
            this.state.objectPlaced = false
            this.placementManager.resetPlacement()
            this.notifyStateChange()
            console.log('🛑 AR session ended')
        }
    }

    getState(): ARSystemState {
        return { ...this.state }
    }

    onStateChange(callback: (state: ARSystemState) => void): void {
        this.onStateChangeCallback = callback
    }

    private notifyStateChange(): void {
        if (this.onStateChangeCallback) {
            this.onStateChangeCallback(this.getState())
        }
    }

    // Getters for individual managers (for advanced usage)
    getWebXRManager(): WebXRManager {
        return this.webxrManager
    }

    getPlacementManager(): ARPlacementManager {
        return this.placementManager
    }

    getHandTrackingManager(): HandTrackingManager {
        return this.handTrackingManager
    }

    getTouchControlManager(): TouchControlManager {
        return this.touchControlManager
    }

    dispose(): void {
        this.touchControlManager.dispose()
        console.log('🗑️ AR System disposed')
    }
}