import * as THREE from 'three'

export type WebXRCapability = 'immersive-ar' | 'hand-tracking' | 'hit-test'

export interface WebXRState {
    isSupported: boolean
    isSessionActive: boolean
    capabilities: WebXRCapability[]
    handTrackingSupported: boolean
    hitTestSupported: boolean
}

export class WebXRManager {
    private renderer: THREE.WebGLRenderer
    private session: XRSession | null = null
    private referenceSpace: XRReferenceSpace | null = null
    private hitTestSource: XRHitTestSource | null = null
    private handInputSources: XRInputSource[] = []
    private state: WebXRState

    constructor(renderer: THREE.WebGLRenderer) {
        this.renderer = renderer
        this.state = {
            isSupported: false,
            isSessionActive: false,
            capabilities: [],
            handTrackingSupported: false,
            hitTestSupported: false
        }
    }

    async initialize(): Promise<void> {
        console.log('🥽 Initializing WebXR Manager...')

        // Check WebXR support
        if (!navigator.xr) {
            console.warn('❌ WebXR not supported in this browser')
            return
        }

        try {
            // Check immersive-ar support
            const arSupported = await navigator.xr.isSessionSupported('immersive-ar')
            if (arSupported) {
                this.state.capabilities.push('immersive-ar')
                this.state.isSupported = true
                console.log('✅ WebXR immersive-ar supported')
            }

            // Check hand tracking support
            const handTrackingSupported = await this.checkHandTrackingSupport()
            if (handTrackingSupported) {
                this.state.capabilities.push('hand-tracking')
                this.state.handTrackingSupported = true
                console.log('✅ WebXR hand tracking supported')
            }

            console.log('🥽 WebXR Manager initialized')
        } catch (error) {
            console.error('❌ Error initializing WebXR:', error)
        }
    }

    private async checkHandTrackingSupport(): Promise<boolean> {
        try {
            // Try to create a session with hand tracking to test support
            const session = await navigator.xr!.requestSession('immersive-ar', {
                requiredFeatures: ['local'],
                optionalFeatures: ['hand-tracking']
            })

            const handTrackingSupported = Array.from(session.inputSources).some(
                (source: XRInputSource) => source.hand !== undefined
            )

            await session.end()
            return handTrackingSupported
        } catch (error) {
            // Hand tracking not supported or session creation failed
            return false
        }
    }

    async startARSession(): Promise<boolean> {
        if (!this.state.isSupported) {
            console.error('❌ WebXR AR not supported')
            return false
        }

        try {
            console.log('🚀 Starting WebXR AR session...')

            // Request AR session with required and optional features
            this.session = await navigator.xr!.requestSession('immersive-ar', {
                requiredFeatures: ['local'],
                optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking', 'hit-test']
            })

            // Setup renderer for XR
            this.renderer.xr.enabled = true
            this.renderer.xr.setSession(this.session)

            // Get reference space
            this.referenceSpace = await this.session.requestReferenceSpace('local')

            // Setup hit test if supported
            await this.setupHitTest()

            // Setup hand tracking if supported
            this.setupHandTracking()

            // Setup session event listeners
            this.session.addEventListener('end', this.onSessionEnd.bind(this))
            this.session.addEventListener('inputsourceschange', this.onInputSourcesChange.bind(this))

            this.state.isSessionActive = true
            console.log('✅ WebXR AR session started successfully')
            return true

        } catch (error) {
            console.error('❌ Failed to start AR session:', error)
            return false
        }
    }

    private async setupHitTest(): Promise<void> {
        if (!this.session || !this.referenceSpace) return

        try {
            const hitTestSource = await this.session!.requestHitTestSource!({
                space: this.referenceSpace
            })

            if (hitTestSource) {
                this.hitTestSource = hitTestSource
                this.state.capabilities.push('hit-test')
                this.state.hitTestSupported = true
                console.log('✅ Hit test source created')
            }
        } catch (error) {
            console.warn('⚠️ Hit test not supported:', error)
        }
    }

    private setupHandTracking(): void {
        if (!this.session) return

        // Check for hand tracking input sources
        for (const inputSource of this.session.inputSources) {
            if (inputSource.hand) {
                this.handInputSources.push(inputSource)
                console.log('✅ Hand tracking input source found')
            }
        }
    }

    performHitTest(frame: XRFrame): XRHitTestResult[] {
        if (!this.hitTestSource) return []

        try {
            return frame.getHitTestResults(this.hitTestSource)
        } catch (error) {
            console.warn('⚠️ Hit test failed:', error)
            return []
        }
    }

    getHandPoses(frame: XRFrame): Map<XRHandedness, XRJointPose[]> {
        const handPoses = new Map<XRHandedness, XRJointPose[]>()

        if (!this.referenceSpace) return handPoses

        for (const inputSource of this.handInputSources) {
            if (inputSource.hand && inputSource.handedness) {
                const jointPoses: XRJointPose[] = []

                // Get poses for all hand joints
                for (const [jointName] of inputSource.hand) {
                    const jointPose = frame.getJointPose!(inputSource.hand.get(jointName)!, this.referenceSpace!)
                    if (jointPose) {
                        jointPoses.push(jointPose)
                    }
                }

                if (jointPoses.length > 0) {
                    handPoses.set(inputSource.handedness, jointPoses)
                }
            }
        }

        return handPoses
    }

    private onSessionEnd(): void {
        console.log('🛑 WebXR session ended')
        this.state.isSessionActive = false
        this.session = null
        this.referenceSpace = null
        this.hitTestSource = null
        this.handInputSources = []
        this.renderer.xr.enabled = false
    }

    private onInputSourcesChange(_event: XRInputSourcesChangeEvent): void {
        console.log('🎮 Input sources changed')

        // Update hand input sources
        this.handInputSources = []
        for (const inputSource of this.session!.inputSources) {
            if (inputSource.hand) {
                this.handInputSources.push(inputSource)
            }
        }
    }

    async endSession(): Promise<void> {
        if (this.session) {
            await this.session.end()
        }
    }

    getState(): WebXRState {
        return { ...this.state }
    }

    isARSupported(): boolean {
        return this.state.isSupported
    }

    isSessionActive(): boolean {
        return this.state.isSessionActive
    }

    isHandTrackingSupported(): boolean {
        return this.state.handTrackingSupported
    }

    isHitTestSupported(): boolean {
        return this.state.hitTestSupported
    }
}