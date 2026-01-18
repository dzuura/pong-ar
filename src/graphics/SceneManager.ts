import * as THREE from 'three'

export class SceneManager {
    private scene: THREE.Scene
    private camera: THREE.PerspectiveCamera
    private renderer: THREE.WebGLRenderer
    private container: HTMLElement

    // Scene objects
    private table: THREE.Group | null = null
    private ball: THREE.Mesh | null = null
    private playerRacket: THREE.Mesh | null = null
    private opponentRacket: THREE.Mesh | null = null

    constructor() {
        this.scene = new THREE.Scene()
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true // For AR transparency
        })

        this.container = document.getElementById('app') || document.body
    }

    async initialize(): Promise<void> {
        console.log('🎨 Initializing Scene Manager...')

        // Setup renderer
        this.renderer.setSize(window.innerWidth, window.innerHeight)
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)) // Optimize for mobile
        this.renderer.shadowMap.enabled = true
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
        this.renderer.outputColorSpace = THREE.SRGBColorSpace

        this.container.appendChild(this.renderer.domElement)

        // Setup camera
        this.camera.position.set(0, 2, 3)
        this.camera.lookAt(0, 0, 0)

        // Setup scene
        this.setupLighting()
        this.createTable()
        this.createBall()
        this.createRackets()

        // Handle window resize
        window.addEventListener('resize', this.onWindowResize.bind(this))

        console.log('✅ Scene Manager initialized')
    }

    private setupLighting(): void {
        // Ambient light for overall illumination
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
        this.scene.add(ambientLight)

        // Directional light for shadows
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
        directionalLight.position.set(5, 10, 5)
        directionalLight.castShadow = true
        directionalLight.shadow.mapSize.width = 1024
        directionalLight.shadow.mapSize.height = 1024
        directionalLight.shadow.camera.near = 0.5
        directionalLight.shadow.camera.far = 50
        directionalLight.shadow.camera.left = -10
        directionalLight.shadow.camera.right = 10
        directionalLight.shadow.camera.top = 10
        directionalLight.shadow.camera.bottom = -10

        this.scene.add(directionalLight)
    }

    private createTable(): void {
        this.table = new THREE.Group()

        // Table surface (2.74m x 1.525m x 0.76m high - official ping pong dimensions)
        const tableGeometry = new THREE.BoxGeometry(2.74, 0.05, 1.525)
        const tableMaterial = new THREE.MeshLambertMaterial({
            color: 0x0066cc, // Blue table
            transparent: false
        })
        const tableMesh = new THREE.Mesh(tableGeometry, tableMaterial)
        tableMesh.position.y = 0.76 // Standard table height
        tableMesh.receiveShadow = true

        // Table legs (simplified)
        const legGeometry = new THREE.BoxGeometry(0.05, 0.76, 0.05)
        const legMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 })

        const legPositions = [
            [-1.3, 0.38, -0.7],
            [1.3, 0.38, -0.7],
            [-1.3, 0.38, 0.7],
            [1.3, 0.38, 0.7]
        ]

        legPositions.forEach(pos => {
            const leg = new THREE.Mesh(legGeometry, legMaterial)
            leg.position.set(pos[0], pos[1], pos[2])
            leg.castShadow = true
            this.table!.add(leg)
        })

        // Net
        const netGeometry = new THREE.PlaneGeometry(2.74, 0.15)
        const netMaterial = new THREE.MeshLambertMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        })
        const net = new THREE.Mesh(netGeometry, netMaterial)
        net.position.set(0, 0.76 + 0.075, 0) // Center of table, raised by half net height
        net.castShadow = true

        this.table.add(tableMesh)
        this.table.add(net)
        this.scene.add(this.table)

        console.log('🏓 Table created with official dimensions')
    }

    private createBall(): void {
        // Standard ping pong ball (40mm diameter)
        const ballGeometry = new THREE.SphereGeometry(0.02, 16, 16) // 16 segments for mobile optimization
        const ballMaterial = new THREE.MeshLambertMaterial({
            color: 0xff6600, // Orange for visibility
            emissive: 0x221100 // Slight glow
        })

        this.ball = new THREE.Mesh(ballGeometry, ballMaterial)
        this.ball.position.set(0, 1, 0)
        this.ball.castShadow = true

        this.scene.add(this.ball)
        console.log('🏓 Ball created')
    }

    private createRackets(): void {
        // Simplified racket geometry (low-poly for performance)
        const racketGeometry = new THREE.CylinderGeometry(0.08, 0.08, 0.01, 12) // 12 segments

        // Player racket (red)
        const playerMaterial = new THREE.MeshLambertMaterial({ color: 0xff0000 })
        this.playerRacket = new THREE.Mesh(racketGeometry, playerMaterial)
        this.playerRacket.position.set(0, 1, 1)
        this.playerRacket.castShadow = true

        // Opponent racket (blue)
        const opponentMaterial = new THREE.MeshLambertMaterial({ color: 0x0000ff })
        this.opponentRacket = new THREE.Mesh(racketGeometry, opponentMaterial)
        this.opponentRacket.position.set(0, 1, -1)
        this.opponentRacket.castShadow = true

        this.scene.add(this.playerRacket)
        this.scene.add(this.opponentRacket)

        console.log('🏓 Rackets created')
    }

    render(): void {
        this.renderer.render(this.scene, this.camera)
    }

    private onWindowResize(): void {
        this.camera.aspect = window.innerWidth / window.innerHeight
        this.camera.updateProjectionMatrix()
        this.renderer.setSize(window.innerWidth, window.innerHeight)
    }

    // Getters for game objects
    getScene(): THREE.Scene { return this.scene }
    getCamera(): THREE.PerspectiveCamera { return this.camera }
    getRenderer(): THREE.WebGLRenderer { return this.renderer }
    getTable(): THREE.Group | null { return this.table }
    getBall(): THREE.Mesh | null { return this.ball }
    getPlayerRacket(): THREE.Mesh | null { return this.playerRacket }
    getOpponentRacket(): THREE.Mesh | null { return this.opponentRacket }

    dispose(): void {
        // Clean up resources
        this.renderer.dispose()

        // Remove from DOM
        if (this.container.contains(this.renderer.domElement)) {
            this.container.removeChild(this.renderer.domElement)
        }

        // Remove event listeners
        window.removeEventListener('resize', this.onWindowResize.bind(this))

        console.log('🗑️ Scene Manager disposed')
    }
}