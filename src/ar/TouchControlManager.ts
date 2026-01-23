import * as THREE from 'three'

export interface TouchState {
    isActive: boolean
    position: THREE.Vector2
    worldPosition: THREE.Vector3 | null
    isPressed: boolean
    lastTouchTime: number
}

export class TouchControlManager {
    private camera: THREE.Camera
    private raycaster: THREE.Raycaster
    private touchPlane: THREE.Plane
    private state: TouchState
    private canvas: HTMLCanvasElement
    private enabled: boolean = false

    constructor(camera: THREE.Camera, canvas: HTMLCanvasElement) {
        this.camera = camera
        this.canvas = canvas
        this.raycaster = new THREE.Raycaster()

        // Create a virtual plane for touch interaction (1 meter in front of camera)
        this.touchPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 1)

        this.state = {
            isActive: false,
            position: new THREE.Vector2(),
            worldPosition: null,
            isPressed: false,
            lastTouchTime: 0
        }

        this.setupEventListeners()
    }

    private setupEventListeners(): void {
        // Touch events
        this.canvas.addEventListener('touchstart', this.onTouchStart.bind(this), { passive: false })
        this.canvas.addEventListener('touchmove', this.onTouchMove.bind(this), { passive: false })
        this.canvas.addEventListener('touchend', this.onTouchEnd.bind(this), { passive: false })

        // Mouse events (for desktop testing)
        this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this))
        this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this))
        this.canvas.addEventListener('mouseup', this.onMouseUp.bind(this))

        console.log('👆 Touch control event listeners setup')
    }

    enable(): void {
        this.enabled = true
        console.log('✅ Touch controls enabled')
    }

    disable(): void {
        this.enabled = false
        this.state.isActive = false
        this.state.isPressed = false
        console.log('❌ Touch controls disabled')
    }

    private onTouchStart(event: TouchEvent): void {
        if (!this.enabled) return

        event.preventDefault()
        const touch = event.touches[0]
        if (touch) {
            this.handleInputStart(touch.clientX, touch.clientY)
        }
    }

    private onTouchMove(event: TouchEvent): void {
        if (!this.enabled) return

        event.preventDefault()
        const touch = event.touches[0]
        if (touch) {
            this.handleInputMove(touch.clientX, touch.clientY)
        }
    }

    private onTouchEnd(event: TouchEvent): void {
        if (!this.enabled) return

        event.preventDefault()
        this.handleInputEnd()
    }

    private onMouseDown(event: MouseEvent): void {
        if (!this.enabled) return

        this.handleInputStart(event.clientX, event.clientY)
    }

    private onMouseMove(event: MouseEvent): void {
        if (!this.enabled || !this.state.isPressed) return

        this.handleInputMove(event.clientX, event.clientY)
    }

    private onMouseUp(_event: MouseEvent): void {
        if (!this.enabled) return

        this.handleInputEnd()
    }

    private handleInputStart(clientX: number, clientY: number): void {
        this.state.isPressed = true
        this.state.isActive = true
        this.state.lastTouchTime = Date.now()

        this.updatePosition(clientX, clientY)
    }

    private handleInputMove(clientX: number, clientY: number): void {
        if (!this.state.isPressed) return

        this.updatePosition(clientX, clientY)
    }

    private handleInputEnd(): void {
        this.state.isPressed = false
        // Keep isActive true for a short time to allow for tap detection
        setTimeout(() => {
            if (!this.state.isPressed) {
                this.state.isActive = false
            }
        }, 100)
    }

    private updatePosition(clientX: number, clientY: number): void {
        // Convert screen coordinates to normalized device coordinates
        const rect = this.canvas.getBoundingClientRect()
        const x = ((clientX - rect.left) / rect.width) * 2 - 1
        const y = -((clientY - rect.top) / rect.height) * 2 + 1

        this.state.position.set(x, y)

        // Calculate world position using raycasting
        this.raycaster.setFromCamera(this.state.position, this.camera)

        // Intersect with virtual plane
        const intersection = new THREE.Vector3()
        const intersected = this.raycaster.ray.intersectPlane(this.touchPlane, intersection)

        if (intersected) {
            this.state.worldPosition = intersection
        } else {
            // Fallback: project to a fixed distance
            const direction = new THREE.Vector3()
            this.raycaster.ray.direction.normalize()
            this.state.worldPosition = this.camera.position.clone()
                .add(direction.multiplyScalar(1)) // 1 meter forward
        }
    }

    getWorldPosition(): THREE.Vector3 | null {
        return this.state.worldPosition ? this.state.worldPosition.clone() : null
    }

    getScreenPosition(): THREE.Vector2 {
        return this.state.position.clone()
    }

    isActive(): boolean {
        return this.state.isActive && this.enabled
    }

    isPressed(): boolean {
        return this.state.isPressed && this.enabled
    }

    isTap(): boolean {
        // Detect tap (quick touch and release)
        const now = Date.now()
        const timeSinceTouch = now - this.state.lastTouchTime
        return this.state.isActive && !this.state.isPressed && timeSinceTouch < 200
    }

    getTouchState(): TouchState {
        return {
            isActive: this.state.isActive,
            position: this.state.position.clone(),
            worldPosition: this.state.worldPosition ? this.state.worldPosition.clone() : null,
            isPressed: this.state.isPressed,
            lastTouchTime: this.state.lastTouchTime
        }
    }

    // Map touch position to racket area (for gameplay)
    mapToRacketPosition(tablePosition: THREE.Vector3, tableSize: { width: number, height: number }): THREE.Vector3 | null {
        if (!this.state.worldPosition) return null

        // Map touch position to player's side of the table
        const racketPosition = new THREE.Vector3()

        // X position: map screen X to table width
        const normalizedX = (this.state.position.x + 1) / 2 // Convert from [-1,1] to [0,1]
        racketPosition.x = tablePosition.x + (normalizedX - 0.5) * tableSize.width * 0.8 // 80% of table width

        // Y position: fixed height above table
        racketPosition.y = tablePosition.y + 0.2 // 20cm above table

        // Z position: player's side of table
        racketPosition.z = tablePosition.z + tableSize.height * 0.4 // Player's side

        return racketPosition
    }

    isControlEnabled(): boolean {
        return this.enabled
    }

    dispose(): void {
        // Remove event listeners
        this.canvas.removeEventListener('touchstart', this.onTouchStart.bind(this))
        this.canvas.removeEventListener('touchmove', this.onTouchMove.bind(this))
        this.canvas.removeEventListener('touchend', this.onTouchEnd.bind(this))
        this.canvas.removeEventListener('mousedown', this.onMouseDown.bind(this))
        this.canvas.removeEventListener('mousemove', this.onMouseMove.bind(this))
        this.canvas.removeEventListener('mouseup', this.onMouseUp.bind(this))

        console.log('🗑️ Touch control manager disposed')
    }
}