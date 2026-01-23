import * as THREE from 'three'
import { WebXRManager } from './WebXRManager'

export interface PlacementState {
    isPlacementMode: boolean
    isObjectPlaced: boolean
    reticleVisible: boolean
    placedPosition: THREE.Vector3 | null
    placedRotation: THREE.Euler | null
}

export class ARPlacementManager {
    private scene: THREE.Scene
    private webxrManager: WebXRManager
    private reticle: THREE.Mesh
    private placedObject: THREE.Object3D | null = null
    private state: PlacementState

    constructor(scene: THREE.Scene, _camera: THREE.Camera, webxrManager: WebXRManager) {
        this.scene = scene
        this.webxrManager = webxrManager
        this.state = {
            isPlacementMode: false,
            isObjectPlaced: false,
            reticleVisible: false,
            placedPosition: null,
            placedRotation: null
        }

        this.reticle = this.createReticle()
    }

    private createReticle(): THREE.Mesh {
        // Create reticle (placement indicator)
        const geometry = new THREE.RingGeometry(0.15, 0.2, 32).rotateX(-Math.PI / 2)
        const material = new THREE.MeshBasicMaterial({
            color: 0x00ff00,
            transparent: true,
            opacity: 0.7,
            side: THREE.DoubleSide
        })

        const reticle = new THREE.Mesh(geometry, material)
        reticle.visible = false
        this.scene.add(reticle)

        console.log('🎯 AR reticle created')
        return reticle
    }

    startPlacementMode(): void {
        if (!this.webxrManager.isSessionActive()) {
            console.warn('⚠️ Cannot start placement mode: WebXR session not active')
            return
        }

        this.state.isPlacementMode = true
        this.state.isObjectPlaced = false
        this.reticle.visible = true
        this.state.reticleVisible = true

        console.log('📍 Placement mode started')
    }

    stopPlacementMode(): void {
        this.state.isPlacementMode = false
        this.reticle.visible = false
        this.state.reticleVisible = false

        console.log('🛑 Placement mode stopped')
    }

    update(frame: XRFrame): void {
        if (!this.state.isPlacementMode || this.state.isObjectPlaced) return

        // Perform hit test to find surfaces
        const hitTestResults = this.webxrManager.performHitTest(frame)

        if (hitTestResults.length > 0) {
            const hit = hitTestResults[0]
            const pose = hit.getPose(frame.session.renderState.baseLayer!.framebuffer as any)

            if (pose) {
                // Update reticle position
                this.reticle.position.setFromMatrixPosition(new THREE.Matrix4().fromArray(pose.transform.matrix))
                this.reticle.quaternion.setFromRotationMatrix(new THREE.Matrix4().fromArray(pose.transform.matrix))

                if (!this.reticle.visible) {
                    this.reticle.visible = true
                    this.state.reticleVisible = true
                }
            }
        } else {
            // No surface detected, hide reticle
            if (this.reticle.visible) {
                this.reticle.visible = false
                this.state.reticleVisible = false
            }
        }
    }

    placeObject(objectToPlace: THREE.Object3D): boolean {
        if (!this.state.isPlacementMode || !this.state.reticleVisible) {
            console.warn('⚠️ Cannot place object: not in placement mode or no surface detected')
            return false
        }

        // Place object at reticle position
        objectToPlace.position.copy(this.reticle.position)
        objectToPlace.quaternion.copy(this.reticle.quaternion)

        // Store placement info
        this.state.placedPosition = this.reticle.position.clone()
        this.state.placedRotation = new THREE.Euler().setFromQuaternion(this.reticle.quaternion)
        this.placedObject = objectToPlace
        this.state.isObjectPlaced = true

        // Stop placement mode
        this.stopPlacementMode()

        console.log('✅ Object placed at:', this.state.placedPosition)
        return true
    }

    handleTouchInput(event: TouchEvent): boolean {
        if (!this.state.isPlacementMode || !this.state.reticleVisible) return false

        // Handle tap to place
        if (event.type === 'touchend' && event.changedTouches.length === 1) {
            // Trigger placement if we have a placed object ready
            if (this.placedObject) {
                return this.placeObject(this.placedObject)
            }
        }

        return false
    }

    getPlacementState(): PlacementState {
        return { ...this.state }
    }

    getPlacedPosition(): THREE.Vector3 | null {
        return this.state.placedPosition ? this.state.placedPosition.clone() : null
    }

    getPlacedRotation(): THREE.Euler | null {
        return this.state.placedRotation ? this.state.placedRotation.clone() : null
    }

    isObjectPlaced(): boolean {
        return this.state.isObjectPlaced
    }

    isInPlacementMode(): boolean {
        return this.state.isPlacementMode
    }

    isReticleVisible(): boolean {
        return this.state.reticleVisible
    }

    resetPlacement(): void {
        this.state.isObjectPlaced = false
        this.state.placedPosition = null
        this.state.placedRotation = null
        this.placedObject = null

        if (this.state.isPlacementMode) {
            this.reticle.visible = true
            this.state.reticleVisible = true
        }

        console.log('🔄 Placement reset')
    }
}