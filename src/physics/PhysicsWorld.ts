import * as CANNON from 'cannon-es'
import * as THREE from 'three'

export interface PhysicsBody {
    cannonBody: CANNON.Body
    threeMesh: THREE.Mesh
    type: 'ball' | 'table' | 'racket' | 'net'
    material: CANNON.Material
}

export class PhysicsWorld {
    private world: CANNON.World
    private physicsBodies: Map<THREE.Mesh, CANNON.Body> = new Map()

    // Physics materials
    private ballMaterial: CANNON.Material
    private tableMaterial: CANNON.Material
    private racketMaterial: CANNON.Material

    constructor() {
        this.world = new CANNON.World()

        // Create physics materials with realistic properties
        this.ballMaterial = new CANNON.Material('ball')
        this.tableMaterial = new CANNON.Material('table')
        this.racketMaterial = new CANNON.Material('racket')

        this.setupMaterials()
    }

    initialize(): void {
        console.log('⚡ Initializing Physics World...')

        // Set gravity (realistic Earth gravity)
        this.world.gravity.set(0, -9.82, 0)

        // Improve performance for mobile
        this.world.broadphase = new CANNON.NaiveBroadphase()
            ; (this.world.solver as any).iterations = 10
        this.world.allowSleep = true

        console.log('✅ Physics World initialized')
    }

    private setupMaterials(): void {
        // Ball material properties
        this.ballMaterial.friction = 0.1
        this.ballMaterial.restitution = 0.8 // Bouncy ball

        // Table material properties  
        this.tableMaterial.friction = 0.4
        this.tableMaterial.restitution = 0.6 // Moderate bounce

        // Racket material properties
        this.racketMaterial.friction = 0.2
        this.racketMaterial.restitution = 0.9 // High bounce for good hits

        // Contact materials (interactions between materials)
        const ballTableContact = new CANNON.ContactMaterial(
            this.ballMaterial,
            this.tableMaterial,
            {
                friction: 0.3,
                restitution: 0.7,
                contactEquationStiffness: 1e8,
                contactEquationRelaxation: 3
            }
        )

        const ballRacketContact = new CANNON.ContactMaterial(
            this.ballMaterial,
            this.racketMaterial,
            {
                friction: 0.2,
                restitution: 0.85,
                contactEquationStiffness: 1e8,
                contactEquationRelaxation: 3
            }
        )

        this.world.addContactMaterial(ballTableContact)
        this.world.addContactMaterial(ballRacketContact)

        console.log('🎯 Physics materials configured')
    }

    addBody(body: CANNON.Body, mesh: THREE.Mesh): void {
        this.world.addBody(body)
        this.physicsBodies.set(mesh, body)
    }

    removeBody(mesh: THREE.Mesh): void {
        const body = this.physicsBodies.get(mesh)
        if (body) {
            this.world.removeBody(body)
            this.physicsBodies.delete(mesh)
        }
    }

    step(deltaTime: number): void {
        // Step the physics simulation
        this.world.step(deltaTime)

        // Sync Three.js meshes with Cannon.js bodies
        this.syncMeshes()
    }

    syncMeshes(): void {
        this.physicsBodies.forEach((body, mesh) => {
            // Update position
            mesh.position.copy(body.position as any)

            // Update rotation
            mesh.quaternion.copy(body.quaternion as any)
        })
    }

    createBallPhysics(): CANNON.Body {
        const shape = new CANNON.Sphere(0.02) // 40mm diameter ping pong ball
        const body = new CANNON.Body({
            mass: 0.0027, // 2.7g - official ping pong ball weight
            shape: shape,
            material: this.ballMaterial,
            linearDamping: 0.01, // Air resistance
            angularDamping: 0.01
        })

        body.position.set(0, 1, 0)

        console.log('🏓 Ball physics body created')
        return body
    }

    createTablePhysics(): CANNON.Body[] {
        const bodies: CANNON.Body[] = []

        // Table surface
        const tableShape = new CANNON.Box(new CANNON.Vec3(2.74 / 2, 0.025, 1.525 / 2))
        const tableBody = new CANNON.Body({
            mass: 0, // Static body
            shape: tableShape,
            material: this.tableMaterial,
            position: new CANNON.Vec3(0, 0.76, 0)
        })
        bodies.push(tableBody)

        // Net (invisible collision box)
        const netShape = new CANNON.Box(new CANNON.Vec3(2.74 / 2, 0.075, 0.01))
        const netBody = new CANNON.Body({
            mass: 0, // Static body
            shape: netShape,
            material: this.tableMaterial,
            position: new CANNON.Vec3(0, 0.76 + 0.075, 0)
        })
        bodies.push(netBody)

        // Table boundaries (invisible walls to detect out-of-bounds)
        const boundaryMaterial = new CANNON.Material('boundary')
        boundaryMaterial.restitution = 0.1

        // Left and right boundaries
        const sideBoundaryShape = new CANNON.Box(new CANNON.Vec3(0.01, 0.5, 1.525 / 2))

        const leftBoundary = new CANNON.Body({
            mass: 0,
            shape: sideBoundaryShape,
            material: boundaryMaterial,
            position: new CANNON.Vec3(-2.74 / 2 - 0.1, 1, 0)
        })

        const rightBoundary = new CANNON.Body({
            mass: 0,
            shape: sideBoundaryShape,
            material: boundaryMaterial,
            position: new CANNON.Vec3(2.74 / 2 + 0.1, 1, 0)
        })

        bodies.push(leftBoundary, rightBoundary)

        // Front and back boundaries (for scoring detection)
        const endBoundaryShape = new CANNON.Box(new CANNON.Vec3(2.74 / 2, 0.5, 0.01))

        const frontBoundary = new CANNON.Body({
            mass: 0,
            shape: endBoundaryShape,
            material: boundaryMaterial,
            position: new CANNON.Vec3(0, 1, 1.525 / 2 + 0.2)
        })

        const backBoundary = new CANNON.Body({
            mass: 0,
            shape: endBoundaryShape,
            material: boundaryMaterial,
            position: new CANNON.Vec3(0, 1, -1.525 / 2 - 0.2)
        })

        bodies.push(frontBoundary, backBoundary)

        console.log('🏓 Table physics bodies created')
        return bodies
    }

    createRacketPhysics(): CANNON.Body {
        const shape = new CANNON.Cylinder(0.08, 0.08, 0.01, 8) // Low-poly cylinder
        const body = new CANNON.Body({
            mass: 0.1, // 100g racket
            shape: shape,
            material: this.racketMaterial
        })

        console.log('🏓 Racket physics body created')
        return body
    }

    // Utility methods
    getWorld(): CANNON.World {
        return this.world
    }

    getPhysicsBody(mesh: THREE.Mesh): CANNON.Body | undefined {
        return this.physicsBodies.get(mesh)
    }

    getBallMaterial(): CANNON.Material {
        return this.ballMaterial
    }

    getTableMaterial(): CANNON.Material {
        return this.tableMaterial
    }

    getRacketMaterial(): CANNON.Material {
        return this.racketMaterial
    }

    dispose(): void {
        // Clear all bodies
        this.physicsBodies.clear()

        // Reset world
        this.world.bodies.length = 0
        this.world.contacts.length = 0

        console.log('🗑️ Physics World disposed')
    }
}