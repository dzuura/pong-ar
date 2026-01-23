# Design Document: Web AR Ping Pong

## Overview

Web AR Ping Pong adalah aplikasi game ping pong berbasis WebAR yang memanfaatkan hand tracking untuk kontrol yang immersive. Aplikasi ini dibangun menggunakan arsitektur modular dengan Three.js sebagai rendering engine, Cannon-es untuk simulasi fisika, dan PeerJS untuk multiplayer networking.

Sistem dirancang untuk memberikan pengalaman AR yang natural dimana pemain menggunakan gerakan tangan mengepal untuk mengontrol raket virtual, dengan dukungan fallback ke touch control untuk perangkat yang tidak mendukung hand tracking.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Browser Environment"
        UI[UI Layer]
        AR[AR System]
        Game[Game Engine]
        Physics[Physics Engine]
        Network[Network Layer]
    end

    subgraph "WebXR APIs"
        HandTrack[Hand Tracking API]
        HitTest[Hit Test API]
        Session[XR Session]
    end

    subgraph "External Services"
        PeerServer[PeerJS Server]
        STUN[STUN/TURN Servers]
    end

    UI --> Game
    AR --> HandTrack
    AR --> HitTest
    AR --> Session
    Game --> Physics
    Game --> AR
    Network --> PeerServer
    Network --> STUN
    Game --> Network
```

### System Layers

1. **Presentation Layer**: UI components dan AR visualization
2. **Game Logic Layer**: Core gameplay, scoring, dan state management
3. **Physics Layer**: Simulasi fisika menggunakan Cannon-es
4. **AR Layer**: WebXR integration dan hand tracking
5. **Network Layer**: P2P communication untuk multiplayer
6. **Platform Layer**: Browser APIs dan device capabilities

## Components and Interfaces

### Core Components

#### 1. AR System (`ARSystem`)

**Responsibilities:**

- Mengelola WebXR session lifecycle
- Melakukan hit testing untuk surface detection
- Menangani placement dan anchoring objek 3D
- Menyediakan fallback untuk perangkat non-AR

**Key Methods:**

```typescript
interface ARSystem {
  initializeXR(): Promise<boolean>;
  startSession(): Promise<XRSession>;
  performHitTest(x: number, y: number): Promise<XRHitTestResult[]>;
  placeObject(position: Vector3): void;
  checkXRSupport(): boolean;
}
```

#### 2. Hand Tracking System (`HandTracker`)

**Responsibilities:**

- Mendeteksi dan melacak posisi tangan
- Mengenali gesture mengepal (fist pose)
- Memetakan koordinat tangan ke posisi raket
- Menyediakan fallback ke touch control

**Key Methods:**

```typescript
interface HandTracker {
  initialize(): Promise<boolean>;
  getHandPose(hand: "left" | "right"): HandPose;
  detectFistGesture(handPose: HandPose): boolean;
  mapHandToRacket(handPosition: Vector3): Vector3;
  enableTouchFallback(): void;
}
```

**Hand Pose Detection:**

- Menggunakan WebXR Hand Input API untuk mendapatkan joint positions
- Menghitung jarak antar finger joints untuk mendeteksi fist gesture
- Threshold detection: jarak fingertip ke palm < 0.03 units untuk semua jari

#### 3. Physics Engine (`PhysicsWorld`)

**Responsibilities:**

- Simulasi fisika bola dan collision detection
- Mengelola material properties (bounce, friction)
- Sinkronisasi antara Three.js dan Cannon-es worlds
- Optimasi performa untuk mobile devices

**Key Methods:**

```typescript
interface PhysicsWorld {
  initialize(): void;
  addBody(body: CANNON.Body, mesh: THREE.Mesh): void;
  step(deltaTime: number): void;
  syncMeshes(): void;
  createBallPhysics(): CANNON.Body;
  createTablePhysics(): CANNON.Body;
}
```

**Physics Configuration:**

- Gravity: -9.82 m/s² (realistic)
- Ball material: restitution 0.8, friction 0.1
- Table material: restitution 0.6, friction 0.4
- Racket material: restitution 0.9, friction 0.2

#### 4. Game Engine (`GameCore`)

**Responsibilities:**

- Mengelola game state dan lifecycle
- Implementasi scoring system (11 points)
- Koordinasi antara semua subsystems
- AI opponent logic

**Key Methods:**

```typescript
interface GameCore {
  initialize(): Promise<void>;
  startGame(mode: "ai" | "multiplayer"): void;
  updateScore(player: "player" | "opponent"): void;
  resetBall(): void;
  checkWinCondition(): boolean;
  pauseGame(): void;
  resumeGame(): void;
}
```

#### 5. AI System (`AIOpponent`)

**Responsibilities:**

- Mengontrol raket lawan dalam mode single player
- Prediksi trajectory bola
- Implementasi difficulty levels dengan randomness

**AI Logic:**

```typescript
interface AIOpponent {
  predictBallPosition(ballVelocity: Vector3, timeAhead: number): Vector3;
  moveRacket(targetPosition: Vector3, deltaTime: number): void;
  addRandomness(position: Vector3, difficulty: number): Vector3;
  shouldHitBall(ballPosition: Vector3): boolean;
}
```

**AI Behavior:**

- Prediction accuracy: 85% pada difficulty normal
- Movement speed: 0.7x dari kecepatan maksimum pemain
- Reaction delay: 100-200ms untuk memberikan kesempatan menang

#### 6. Multiplayer System (`NetworkManager`)

**Responsibilities:**

- Mengelola P2P connections menggunakan PeerJS
- Sinkronisasi game state antar pemain
- Implementasi authoritative host pattern
- Handling latency dan packet loss

**Key Methods:**

```typescript
interface NetworkManager {
  createRoom(): Promise<string>;
  joinRoom(roomId: string): Promise<boolean>;
  sendGameState(state: GameState): void;
  receiveGameState(callback: (state: GameState) => void): void;
  disconnect(): void;
}
```

**Network Architecture:**

- Host-authoritative: Host menghitung posisi bola
- Client prediction: Client memprediksi movement untuk responsiveness
- State synchronization: 60Hz untuk smooth gameplay
- Interpolation: Linear interpolation untuk smooth movement

### Data Flow

```mermaid
sequenceDiagram
    participant User
    participant HandTracker
    participant GameCore
    participant PhysicsWorld
    participant NetworkManager

    User->>HandTracker: Hand gesture
    HandTracker->>GameCore: Racket position
    GameCore->>PhysicsWorld: Update racket body
    PhysicsWorld->>GameCore: Ball collision
    GameCore->>NetworkManager: Send state (if multiplayer)
    NetworkManager->>GameCore: Receive opponent state
    GameCore->>User: Visual feedback
```

## Data Models

### Core Data Structures

#### GameState

```typescript
interface GameState {
  ballPosition: Vector3;
  ballVelocity: Vector3;
  playerRacketPosition: Vector3;
  opponentRacketPosition: Vector3;
  playerScore: number;
  opponentScore: number;
  gamePhase: "placement" | "menu" | "playing" | "paused" | "finished";
  timestamp: number;
}
```

#### HandPose

```typescript
interface HandPose {
  joints: {
    wrist: Vector3;
    thumb: Vector3[];
    index: Vector3[];
    middle: Vector3[];
    ring: Vector3[];
    pinky: Vector3[];
  };
  confidence: number;
  isFist: boolean;
}
```

#### PhysicsBody

```typescript
interface PhysicsBody {
  cannonBody: CANNON.Body;
  threeMesh: THREE.Mesh;
  type: "ball" | "table" | "racket" | "net";
  material: PhysicsMaterial;
}
```

#### NetworkMessage

```typescript
interface NetworkMessage {
  type: "gameState" | "playerAction" | "gameEvent";
  timestamp: number;
  data: any;
  playerId: string;
}
```

### Asset Management

#### 3D Models

- **Table**: Low-poly ping pong table (~500 triangles)
- **Ball**: Sphere with 16 segments (~256 triangles)
- **Racket**: Simple paddle model (~200 triangles)
- **Net**: Plane with transparency texture (~100 triangles)

#### Materials

- **Table**: PBR material dengan diffuse, normal, roughness maps
- **Ball**: Emissive material untuk visibility
- **Racket**: Color-coded materials (red/blue)

#### Textures

- Resolution: 512x512 untuk mobile optimization
- Format: WebP dengan fallback ke PNG
- Compression: Basis Universal untuk optimal loading

## Error Handling

### WebXR Compatibility

```typescript
class XRCompatibilityChecker {
  async checkSupport(): Promise<XRSupportResult> {
    if (!navigator.xr) {
      return { supported: false, reason: "WebXR not available" };
    }

    const arSupported = await navigator.xr.isSessionSupported("immersive-ar");
    const handTrackingSupported = await this.checkHandTracking();

    return {
      supported: arSupported,
      handTracking: handTrackingSupported,
      fallbackRequired: !handTrackingSupported,
    };
  }
}
```

### Network Error Handling

```typescript
class NetworkErrorHandler {
  handleConnectionLoss(): void {
    // Pause game, show reconnection UI
    this.gameCore.pauseGame();
    this.ui.showReconnectionDialog();
    this.attemptReconnection();
  }

  handleLatencySpike(latency: number): void {
    if (latency > 200) {
      // Increase interpolation buffer
      this.networkManager.adjustBufferSize(latency);
    }
  }
}
```

### Performance Monitoring

```typescript
class PerformanceMonitor {
  monitorFrameRate(): void {
    if (this.averageFPS < 45) {
      this.gameCore.reduceLOD();
      this.physicsWorld.reduceSteps();
    }
  }

  monitorMemoryUsage(): void {
    if (performance.memory.usedJSHeapSize > this.memoryThreshold) {
      this.assetManager.unloadUnusedAssets();
    }
  }
}
```

## Testing Strategy

### Unit Testing

- **Framework**: Jest untuk JavaScript testing
- **Coverage**: Minimum 80% code coverage
- **Focus Areas**:
  - Game logic dan scoring system
  - Physics calculations
  - Network message handling
  - Hand tracking gesture recognition

### Property-Based Testing

- **Framework**: fast-check untuk JavaScript property testing
- **Test Configuration**: Minimum 100 iterations per property
- **Focus Areas**:
  - Physics simulation consistency
  - Network synchronization properties
  - Game state transitions
  - Hand tracking accuracy

### Integration Testing

- **WebXR Testing**: Menggunakan WebXR emulator untuk CI/CD
- **Network Testing**: Mock PeerJS connections untuk multiplayer scenarios
- **Performance Testing**: Automated performance regression tests
- **Cross-browser Testing**: Chrome, Safari, Firefox pada mobile devices

### Manual Testing

- **Device Testing**: Testing pada berbagai perangkat Android/iOS
- **Hand Tracking Calibration**: Testing akurasi gesture recognition
- **Network Conditions**: Testing pada berbagai kondisi jaringan
- **User Experience**: Usability testing untuk AR placement dan controls

## Correctness Properties

_A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees._

### Property 1: Surface Detection and Object Placement

_For any_ detected horizontal surface, when a user taps on the reticle, the system should place the ping pong table at the exact coordinates of the tap and lock it as an anchor point with correct real-world scaling (1 Three.js unit = 1 meter)
**Validates: Requirements 1.2, 1.3, 1.4, 1.5, 1.6**

### Property 2: Hand Tracking Gesture Recognition and Mapping

_For any_ hand pose detected by WebXR Hand Tracking, when the hand is in a fist gesture (all fingertips within 0.03 units of palm), the system should activate racket control and map the 3D hand position to the racket position within valid table boundaries
**Validates: Requirements 2.1, 2.2, 2.3, 2.4**

### Property 3: Gesture State Transitions

_For any_ hand that transitions from fist to open pose, the racket control should be deactivated, and visual feedback (racket highlighting) should be removed
**Validates: Requirements 2.5, 2.6**

### Property 4: Physics Collision Response

_For any_ collision between the ball and any surface (racket, table, net), the physics engine should calculate the resulting velocity based on the surface material properties, impact angle, and incoming velocity, maintaining realistic physics behavior
**Validates: Requirements 3.1, 3.2, 3.3**

### Property 5: Game Boundary Detection

_For any_ ball position, when the ball exits the valid playing area (table boundaries), the system should detect the out-of-bounds condition and award the point to the appropriate player
**Validates: Requirements 3.4, 6.1, 6.2**

### Property 6: Physics Constraints

_For any_ ball state during gameplay, the ball velocity should remain within playable limits, gravity should be consistently applied at -9.82 m/s², and air resistance should be realistically simulated
**Validates: Requirements 3.5, 3.6**

### Property 7: AI Prediction and Movement

_For any_ ball trajectory when in AI mode, the AI should predict the ball's landing position with 85% accuracy and move the opponent racket toward that position at 0.7x maximum player speed with 100-200ms reaction delay
**Validates: Requirements 4.2, 4.3, 4.4**

### Property 8: AI Physics Integration

_For any_ AI racket movement and ball collision, the physics engine should calculate ball response based on AI racket position and timing, with the AI adapting difficulty based on game state
**Validates: Requirements 4.5, 4.6**

### Property 9: Room ID Uniqueness

_For any_ room creation request, the system should generate a unique room ID that has never been used before in the current session
**Validates: Requirements 5.1**

### Property 10: Multiplayer State Synchronization

_For any_ connected multiplayer session, racket positions should be synchronized between players in real-time, and ball position should be authoritatively sent from host to client at 60Hz
**Validates: Requirements 5.3, 5.4**

### Property 11: Network Resilience

_For any_ network condition with latency > 200ms or packet loss, the system should use interpolation to maintain smooth gameplay and handle disconnection/reconnection gracefully
**Validates: Requirements 5.5, 5.6**

### Property 12: Scoring and Game State

_For any_ point scored, the game should update the score correctly, reset the ball to center position, and end the game when either player reaches 11 points
**Validates: Requirements 6.3, 6.4, 6.5**

### Property 13: Asset Optimization

_For any_ 3D model used in the game, the triangle count should be below optimization thresholds (table < 500, ball < 256, racket < 200, net < 100 triangles)
**Validates: Requirements 7.2**

### Property 14: Performance Adaptation

_For any_ performance drop below 45 FPS, the system should automatically reduce visual quality, limit lighting effects, and maintain object pooling to prevent garbage collection
**Validates: Requirements 7.4, 7.5**

### Property 15: Hand Tracking Status Indication

_For any_ hand tracking state change (active/inactive), the UI should display the current status and provide appropriate visual feedback
**Validates: Requirements 8.7**

### Property 16: UI Transparency and Minimalism

_For any_ UI element displayed during AR gameplay, it should have appropriate transparency to not obstruct the camera view and only essential elements should be visible during active gameplay
**Validates: Requirements 9.1, 9.7**

### Property 17: Audio Collision Feedback

_For any_ collision event (ball-racket, ball-table, scoring), the appropriate audio effect should be played using Three.js AudioListener for spatial audio positioning
**Validates: Requirements 10.1, 10.2, 10.3**

### Property 18: Audio Performance Optimization

_For any_ audio playback, the system should maintain performance without causing frame rate drops and provide volume/mute controls
**Validates: Requirements 10.5, 10.6**

## Error Handling

### WebXR and Hand Tracking Fallbacks

#### Capability Detection

```typescript
class CapabilityDetector {
  async detectCapabilities(): Promise<SystemCapabilities> {
    const capabilities = {
      webxr: false,
      handTracking: false,
      immersiveAR: false,
    };

    if ("xr" in navigator) {
      capabilities.webxr = true;
      capabilities.immersiveAR =
        await navigator.xr.isSessionSupported("immersive-ar");

      if (capabilities.immersiveAR) {
        try {
          const session = await navigator.xr.requestSession("immersive-ar", {
            requiredFeatures: ["hand-tracking"],
          });
          capabilities.handTracking = true;
          session.end();
        } catch (e) {
          capabilities.handTracking = false;
        }
      }
    }

    return capabilities;
  }
}
```

#### Graceful Degradation Strategy

1. **Full AR + Hand Tracking**: Optimal experience
2. **AR + Touch Control**: Fallback when hand tracking unavailable
3. **Non-AR Mode**: Emergency fallback for unsupported devices
4. **Error State**: Clear messaging with device compatibility info

### Network Error Recovery

#### Connection Management

```typescript
class ConnectionManager {
  private reconnectionAttempts = 0;
  private maxReconnectionAttempts = 5;

  async handleConnectionLoss(): Promise<void> {
    this.gameCore.pauseGame();
    this.ui.showConnectionLostDialog();

    while (this.reconnectionAttempts < this.maxReconnectionAttempts) {
      try {
        await this.attemptReconnection();
        this.gameCore.resumeGame();
        return;
      } catch (error) {
        this.reconnectionAttempts++;
        await this.delay(2000 * this.reconnectionAttempts); // Exponential backoff
      }
    }

    this.ui.showConnectionFailedDialog();
  }
}
```

#### State Synchronization Recovery

- **State Checksum**: Verify game state consistency between peers
- **Rollback Mechanism**: Revert to last known good state on desync
- **Authority Transfer**: Transfer host authority if host disconnects

### Performance Degradation Handling

#### Adaptive Quality System

```typescript
class AdaptiveQualityManager {
  private performanceHistory: number[] = [];
  private qualityLevel = "high";

  updatePerformance(deltaTime: number): void {
    const fps = 1000 / deltaTime;
    this.performanceHistory.push(fps);

    if (this.performanceHistory.length > 60) {
      this.performanceHistory.shift();
    }

    const averageFPS =
      this.performanceHistory.reduce((a, b) => a + b) /
      this.performanceHistory.length;

    if (averageFPS < 45 && this.qualityLevel !== "low") {
      this.degradeQuality();
    } else if (averageFPS > 55 && this.qualityLevel !== "high") {
      this.improveQuality();
    }
  }

  private degradeQuality(): void {
    switch (this.qualityLevel) {
      case "high":
        this.qualityLevel = "medium";
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio * 0.8, 1));
        this.disableAdvancedLighting();
        break;
      case "medium":
        this.qualityLevel = "low";
        this.renderer.setPixelRatio(0.6);
        this.reduceShadowQuality();
        this.enableObjectCulling();
        break;
    }
  }
}
```

### Memory Management

#### Asset Lifecycle Management

```typescript
class AssetManager {
  private loadedAssets = new Map<string, THREE.Object3D>();
  private assetUsageCount = new Map<string, number>();

  loadAsset(path: string): Promise<THREE.Object3D> {
    if (this.loadedAssets.has(path)) {
      this.assetUsageCount.set(path, (this.assetUsageCount.get(path) || 0) + 1);
      return Promise.resolve(this.loadedAssets.get(path)!.clone());
    }

    return this.loader.load(path).then((asset) => {
      this.loadedAssets.set(path, asset);
      this.assetUsageCount.set(path, 1);
      return asset.clone();
    });
  }

  releaseAsset(path: string): void {
    const count = this.assetUsageCount.get(path) || 0;
    if (count <= 1) {
      const asset = this.loadedAssets.get(path);
      if (asset) {
        this.disposeAsset(asset);
        this.loadedAssets.delete(path);
        this.assetUsageCount.delete(path);
      }
    } else {
      this.assetUsageCount.set(path, count - 1);
    }
  }
}
```

## Testing Strategy

### Unit Testing Framework

- **Framework**: Jest 29.x for JavaScript testing
- **Coverage Target**: Minimum 80% code coverage
- **Test Structure**: Co-located test files using `.test.js` suffix
- **Mocking Strategy**: Mock WebXR APIs, PeerJS connections, and Three.js components

### Property-Based Testing Configuration

- **Framework**: fast-check 3.x for JavaScript property testing
- **Test Iterations**: Minimum 100 iterations per property test
- **Generators**: Custom generators for game states, hand poses, and network messages
- **Shrinking**: Automatic test case minimization for failed properties

#### Property Test Examples

```typescript
// Property 4: Physics Collision Response
test("Physics collision response property", () => {
  fc.assert(
    fc.property(
      fc.record({
        ballVelocity: fc.array(fc.float(-10, 10), {
          minLength: 3,
          maxLength: 3,
        }),
        surfaceNormal: fc.array(fc.float(-1, 1), {
          minLength: 3,
          maxLength: 3,
        }),
        restitution: fc.float(0.1, 1.0),
      }),
      ({ ballVelocity, surfaceNormal, restitution }) => {
        const result = physicsEngine.calculateCollision(
          ballVelocity,
          surfaceNormal,
          restitution,
        );

        // Property: Collision should conserve energy (within restitution factor)
        const initialEnergy = ballVelocity.reduce((sum, v) => sum + v * v, 0);
        const finalEnergy = result.reduce((sum, v) => sum + v * v, 0);

        return finalEnergy <= initialEnergy * restitution * restitution + 0.001; // Small epsilon for floating point
      },
    ),
    { numRuns: 100 },
  );
});

// Property 9: Room ID Uniqueness
test("Room ID uniqueness property", () => {
  fc.assert(
    fc.property(fc.integer(1, 1000), (numRooms) => {
      const roomIds = new Set();

      for (let i = 0; i < numRooms; i++) {
        const roomId = roomSystem.createRoom();
        if (roomIds.has(roomId)) {
          return false; // Duplicate found
        }
        roomIds.add(roomId);
      }

      return roomIds.size === numRooms;
    }),
    { numRuns: 100 },
  );
});
```

### Integration Testing Strategy

#### WebXR Testing Environment

```typescript
class MockXRSystem {
  private mockSession: MockXRSession;
  private mockInputSources: XRInputSource[] = [];

  setupHandTrackingMock(): void {
    const mockHand = {
      joints: new Map([
        ["wrist", { transform: { position: { x: 0, y: 0, z: 0 } } }],
        [
          "thumb-tip",
          { transform: { position: { x: 0.02, y: 0.01, z: 0.01 } } },
        ],
        // ... other joints
      ]),
    };

    this.mockInputSources.push({
      hand: mockHand,
      handedness: "right",
      targetRayMode: "tracked-pointer",
    });
  }
}
```

#### Network Testing Framework

```typescript
class MockPeerConnection {
  private messageQueue: NetworkMessage[] = [];
  private latencyMs = 0;

  simulateLatency(ms: number): void {
    this.latencyMs = ms;
  }

  send(message: NetworkMessage): void {
    setTimeout(() => {
      this.onMessage(message);
    }, this.latencyMs);
  }

  simulatePacketLoss(probability: number): void {
    this.send = (message) => {
      if (Math.random() > probability) {
        setTimeout(() => this.onMessage(message), this.latencyMs);
      }
    };
  }
}
```

### Performance Testing

#### Automated Performance Benchmarks

```typescript
class PerformanceBenchmark {
  async runFrameRateTest(durationMs: number): Promise<PerformanceResult> {
    const startTime = performance.now();
    const frameTimings: number[] = [];

    const measureFrame = () => {
      const frameTime = performance.now();
      frameTimings.push(frameTime);

      if (frameTime - startTime < durationMs) {
        requestAnimationFrame(measureFrame);
      } else {
        this.analyzeResults(frameTimings);
      }
    };

    requestAnimationFrame(measureFrame);
  }

  private analyzeResults(timings: number[]): PerformanceResult {
    const frameTimes = timings.slice(1).map((time, i) => time - timings[i]);
    const averageFPS =
      1000 / (frameTimes.reduce((a, b) => a + b) / frameTimes.length);
    const minFPS = 1000 / Math.max(...frameTimes);

    return {
      averageFPS,
      minFPS,
      frameDrops: frameTimes.filter((time) => time > 16.67).length, // 60 FPS threshold
      memoryUsage: (performance as any).memory?.usedJSHeapSize || 0,
    };
  }
}
```

### Cross-Platform Testing Matrix

#### Device Testing Coverage

- **Android Devices**: Samsung Galaxy S21+, Google Pixel 6, OnePlus 9
- **iOS Devices**: iPhone 12 Pro, iPhone 13, iPad Pro
- **Browsers**: Chrome 90+, Safari 14+, Firefox 90+ (limited WebXR support)
- **AR Capabilities**: Quest 2/3 (via browser), HoloLens 2, Magic Leap 2

#### Test Automation Pipeline

```yaml
# GitHub Actions workflow example
test-matrix:
  strategy:
    matrix:
      browser: [chrome, safari, firefox]
      device: [android, ios, desktop]
      feature: [webxr, hand-tracking, touch-fallback]

  steps:
    - name: Setup WebXR Emulator
      run: npm install @webxr-input-profiles/registry

    - name: Run Property Tests
      run: npm test -- --testNamePattern="Property.*" --verbose
      env:
        BROWSER: ${{ matrix.browser }}
        DEVICE: ${{ matrix.device }}

    - name: Performance Benchmark
      run: npm run benchmark
      if: matrix.device == 'android'
```

### Manual Testing Protocols

#### Hand Tracking Calibration Tests

1. **Gesture Recognition Accuracy**: Test fist detection across different hand sizes and orientations
2. **Tracking Stability**: Verify consistent tracking during rapid hand movements
3. **Occlusion Handling**: Test behavior when hands are partially occluded
4. **Multi-hand Scenarios**: Verify single-hand selection when both hands are visible

#### Network Condition Testing

1. **Latency Simulation**: Test gameplay with 50ms, 100ms, 200ms, 500ms latency
2. **Bandwidth Limitation**: Test with 1Mbps, 512kbps, 256kbps connections
3. **Packet Loss**: Test with 1%, 5%, 10% packet loss rates
4. **Connection Interruption**: Test disconnect/reconnect scenarios

#### User Experience Testing

1. **AR Placement Accuracy**: Verify table placement on various surfaces
2. **Lighting Conditions**: Test in bright, dim, and mixed lighting
3. **Surface Textures**: Test hit detection on different surface materials
4. **User Fatigue**: Extended play sessions to test hand tracking comfort
