import * as THREE from 'three'
import { WebXRManager } from './WebXRManager'

export type HandGesture = 'open' | 'fist' | 'unknown'
export type HandSide = 'left' | 'right'

export interface HandState {
    isTracked: boolean
    position: THREE.Vector3
    rotation: THREE.Quaternion
    gesture: HandGesture
    confidence: number
}

export interface HandTrackingState {
    isActive: boolean
    leftHand: HandState
    rightHand: HandState
    activeHand: HandSide | null
}

export class HandTrackingManager {
    private webxrManager: WebXRManager
    private state: HandTrackingState
    private gestureThreshold = 0.7 // Confidence threshold for gesture detection

    constructor(webxrManager: WebXRManager) {
        this.webxrManager = webxrManager
        this.state = {
            isActive: false,
            leftHand: this.createEmptyHandState(),
            rightHand: this.createEmptyHandState(),
            activeHand: null
        }
    }

    private createEmptyHandState(): HandState {
        return {
            isTracked: false,
            position: new THREE.Vector3(),
            rotation: new THREE.Quaternion(),
            gesture: 'unknown',
            confidence: 0
        }
    }

    initialize(): void {
        console.log('👋 Initializing Hand Tracking Manager...')

        if (this.webxrManager.isHandTrackingSupported()) {
            this.state.isActive = true
            console.log('✅ Hand tracking initialized')
        } else {
            console.log('⚠️ Hand tracking not supported, will use fallback controls')
        }
    }

    update(frame: XRFrame): void {
        if (!this.state.isActive || !this.webxrManager.isSessionActive()) return

        // Get hand poses from WebXR
        const handPoses = this.webxrManager.getHandPoses(frame)

        // Update left hand
        this.updateHandState('left', handPoses.get('left'))

        // Update right hand
        this.updateHandState('right', handPoses.get('right'))

        // Determine active hand (prioritize fist gesture)
        this.updateActiveHand()
    }

    private updateHandState(handSide: HandSide, jointPoses?: XRJointPose[]): void {
        const handState = handSide === 'left' ? this.state.leftHand : this.state.rightHand

        if (!jointPoses || jointPoses.length === 0) {
            handState.isTracked = false
            handState.confidence = 0
            handState.gesture = 'unknown'
            return
        }

        handState.isTracked = true

        // Use wrist pose as hand position (index 0 is typically wrist)
        if (jointPoses[0]) {
            const wristPose = jointPoses[0]
            handState.position.set(
                wristPose.transform.position.x,
                wristPose.transform.position.y,
                wristPose.transform.position.z
            )
            handState.rotation.set(
                wristPose.transform.orientation.x,
                wristPose.transform.orientation.y,
                wristPose.transform.orientation.z,
                wristPose.transform.orientation.w
            )
        }

        // Detect gesture based on joint positions
        const gesture = this.detectGesture(jointPoses)
        handState.gesture = gesture.type
        handState.confidence = gesture.confidence
    }

    private detectGesture(jointPoses: XRJointPose[]): { type: HandGesture, confidence: number } {
        // Simple gesture detection based on finger curl
        // This is a simplified implementation - real gesture detection would be more complex

        if (jointPoses.length < 5) {
            return { type: 'unknown', confidence: 0 }
        }

        try {
            // Get key joint positions (simplified)
            const wrist = jointPoses[0]?.transform.position
            const indexTip = jointPoses[8]?.transform.position // Approximate index finger tip
            const middleTip = jointPoses[12]?.transform.position // Approximate middle finger tip

            if (!wrist || !indexTip || !middleTip) {
                return { type: 'unknown', confidence: 0 }
            }

            // Calculate distances from wrist to fingertips
            const indexDistance = this.calculateDistance(wrist, indexTip)
            const middleDistance = this.calculateDistance(wrist, middleTip)

            // Simple heuristic: if fingers are close to wrist, it's likely a fist
            const avgDistance = (indexDistance + middleDistance) / 2
            const fistThreshold = 0.08 // 8cm average distance for fist

            if (avgDistance < fistThreshold) {
                return { type: 'fist', confidence: 0.8 }
            } else {
                return { type: 'open', confidence: 0.7 }
            }

        } catch (error) {
            console.warn('⚠️ Error detecting gesture:', error)
            return { type: 'unknown', confidence: 0 }
        }
    }

    private calculateDistance(pos1: DOMPointReadOnly, pos2: DOMPointReadOnly): number {
        const dx = pos1.x - pos2.x
        const dy = pos1.y - pos2.y
        const dz = pos1.z - pos2.z
        return Math.sqrt(dx * dx + dy * dy + dz * dz)
    }

    private updateActiveHand(): void {
        const leftFist = this.state.leftHand.gesture === 'fist' &&
            this.state.leftHand.confidence > this.gestureThreshold
        const rightFist = this.state.rightHand.gesture === 'fist' &&
            this.state.rightHand.confidence > this.gestureThreshold

        // Prioritize right hand, then left hand
        if (rightFist) {
            this.state.activeHand = 'right'
        } else if (leftFist) {
            this.state.activeHand = 'left'
        } else {
            this.state.activeHand = null
        }
    }

    getActiveHandPosition(): THREE.Vector3 | null {
        if (!this.state.activeHand) return null

        const handState = this.state.activeHand === 'left' ?
            this.state.leftHand : this.state.rightHand

        return handState.isTracked ? handState.position.clone() : null
    }

    getActiveHandRotation(): THREE.Quaternion | null {
        if (!this.state.activeHand) return null

        const handState = this.state.activeHand === 'left' ?
            this.state.leftHand : this.state.rightHand

        return handState.isTracked ? handState.rotation.clone() : null
    }

    getHandState(handSide: HandSide): HandState {
        const handState = handSide === 'left' ? this.state.leftHand : this.state.rightHand
        return {
            isTracked: handState.isTracked,
            position: handState.position.clone(),
            rotation: handState.rotation.clone(),
            gesture: handState.gesture,
            confidence: handState.confidence
        }
    }

    getTrackingState(): HandTrackingState {
        return {
            isActive: this.state.isActive,
            leftHand: this.getHandState('left'),
            rightHand: this.getHandState('right'),
            activeHand: this.state.activeHand
        }
    }

    isHandTrackingActive(): boolean {
        return this.state.isActive
    }

    isAnyHandTracked(): boolean {
        return this.state.leftHand.isTracked || this.state.rightHand.isTracked
    }

    hasActiveHand(): boolean {
        return this.state.activeHand !== null
    }

    getActiveHandSide(): HandSide | null {
        return this.state.activeHand
    }
}