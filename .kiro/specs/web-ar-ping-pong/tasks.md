# Implementation Plan: Web AR Ping Pong

## Overview

Implementasi akan dilakukan secara bertahap mengikuti roadmap yang telah ditentukan: Setup & Physics → WebXR AR → Gameplay & AI → Multiplayer → Polish. Setiap fase akan dibangun secara incremental dengan testing yang komprehensif untuk memastikan kualitas dan performa optimal.

## Tasks

- [x] 1. Setup Project Environment dan Basic Physics (Fase 1)
  - Initialize Vite project dengan Three.js, Cannon-es, dan PeerJS dependencies
  - Setup development environment dengan hot reload dan TypeScript support
  - Create basic project structure dengan modular architecture
  - _Requirements: Foundation untuk semua requirements_

- [x] 1.1 Create basic 3D scene dengan meja ping pong
  - Setup Three.js scene, camera, renderer, dan basic lighting
  - Create low-poly ping pong table geometry (< 500 triangles)
  - Add basic materials dan textures untuk table, net, dan environment
  - _Requirements: 7.2_

- [ ]\* 1.2 Write property test untuk asset optimization
  - **Property 13: Asset Optimization**
  - **Validates: Requirements 7.2**

- [x] 1.3 Integrate Cannon-es physics engine
  - Initialize Cannon physics world dengan gravity dan basic materials
  - Create physics bodies untuk table, ball, dan boundaries
  - Implement physics-Three.js synchronization loop
  - _Requirements: 3.1, 3.2, 3.5, 3.6_

- [ ]\* 1.4 Write property tests untuk physics constraints
  - **Property 6: Physics Constraints**
  - **Validates: Requirements 3.5, 3.6**

- [x] 1.5 Implement basic ball physics dan bouncing
  - Create ball dengan realistic bounce materials (restitution 0.8)
  - Implement ball-table collision dengan proper physics response
  - Add ball reset mechanism ke center position
  - _Requirements: 3.1, 3.2, 6.4_

- [ ]\* 1.6 Write property test untuk physics collision response
  - **Property 4: Physics Collision Response**
  - **Validates: Requirements 3.1, 3.2, 3.3**

- [x] 2. Checkpoint - Basic Physics Working
  - Ensure all tests pass, ask the user if questions arise.

- [x] 3. Implement WebXR AR System (Fase 2)
  - Setup WebXR session management dengan immersive-ar mode
  - Implement capability detection untuk WebXR dan hand tracking support
  - Create fallback system untuk unsupported devices
  - _Requirements: 1.1, 8.1, 8.2_

- [x] 3.1 Implement hit testing dan surface detection
  - Setup WebXR hit test untuk horizontal surface detection
  - Create reticle visualization untuk placement guidance
  - Implement tap-to-place functionality dengan anchor system
  - _Requirements: 1.2, 1.3, 1.4, 1.5_

- [ ]\* 3.2 Write property test untuk surface detection dan placement
  - **Property 1: Surface Detection and Object Placement**
  - **Validates: Requirements 1.2, 1.3, 1.4, 1.5, 1.6**

- [x] 3.3 Implement WebXR hand tracking system
  - Setup hand tracking dengan WebXR Hand Input API
  - Create hand pose detection untuk fist gesture recognition
  - Implement coordinate mapping dari hand position ke racket position
  - _Requirements: 2.1, 2.2, 2.3_

- [ ]\* 3.4 Write property tests untuk hand tracking
  - **Property 2: Hand Tracking Gesture Recognition and Mapping**
  - **Validates: Requirements 2.1, 2.2, 2.3, 2.4**

- [x] 3.5 Implement touch control fallback system
  - Create touch input handler untuk devices tanpa hand tracking
  - Implement raycasting dari screen coordinates ke 3D world
  - Add smooth transition antara hand tracking dan touch control
  - _Requirements: 2.7, 8.3_

- [ ]\* 3.6 Write property test untuk gesture state transitions
  - **Property 3: Gesture State Transitions**
  - **Validates: Requirements 2.5, 2.6**

- [ ] 4. Checkpoint - AR System Functional
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Implement Game Logic dan AI System (Fase 3)
  - Create game state management dengan scoring system
  - Implement game loop dengan start, pause, resume, reset functionality
  - Add win condition detection (11 points) dan game over handling
  - _Requirements: 6.1, 6.2, 6.3, 6.5_

- [ ] 5.1 Implement boundary detection dan scoring
  - Create collision detection untuk ball out-of-bounds
  - Implement scoring logic berdasarkan ball exit side
  - Add score display dengan real-time updates
  - _Requirements: 3.4, 6.1, 6.2, 6.4_

- [ ]\* 5.2 Write property tests untuk scoring system
  - **Property 5: Game Boundary Detection**
  - **Validates: Requirements 3.4, 6.1, 6.2**
  - **Property 12: Scoring and Game State**
  - **Validates: Requirements 6.3, 6.4, 6.5**

- [ ] 5.3 Implement AI opponent system
  - Create AI prediction algorithm untuk ball trajectory
  - Implement AI racket movement dengan speed limitations
  - Add randomness dan difficulty adjustment untuk balanced gameplay
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [ ]\* 5.4 Write property tests untuk AI system
  - **Property 7: AI Prediction and Movement**
  - **Validates: Requirements 4.2, 4.3, 4.4**
  - **Property 8: AI Physics Integration**
  - **Validates: Requirements 4.5, 4.6**

- [ ] 5.5 Implement racket-ball collision system
  - Create precise collision detection antara racket dan ball
  - Implement physics response berdasarkan racket velocity dan angle
  - Add visual dan audio feedback untuk successful hits
  - _Requirements: 3.1, 4.5_

- [ ] 6. Checkpoint - Single Player Mode Complete
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 7. Implement Multiplayer P2P System (Fase 4)
  - Setup PeerJS connection management dengan signaling server
  - Implement room creation dengan unique ID generation
  - Create peer discovery dan connection establishment
  - _Requirements: 5.1, 5.2_

- [ ] 7.1 Implement authoritative networking
  - Setup host-client architecture dengan authoritative ball physics
  - Implement state synchronization untuk racket positions
  - Add client prediction dan server reconciliation
  - _Requirements: 5.3, 5.4_

- [ ]\* 7.2 Write property tests untuk multiplayer system
  - **Property 9: Room ID Uniqueness**
  - **Validates: Requirements 5.1**
  - **Property 10: Multiplayer State Synchronization**
  - **Validates: Requirements 5.3, 5.4**

- [ ] 7.3 Implement network resilience
  - Add latency compensation dengan interpolation
  - Implement reconnection handling dengan graceful degradation
  - Create packet loss detection dan recovery mechanisms
  - _Requirements: 5.5, 5.6_

- [ ]\* 7.4 Write property test untuk network resilience
  - **Property 11: Network Resilience**
  - **Validates: Requirements 5.5, 5.6**

- [ ] 8. Checkpoint - Multiplayer System Working
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Implement UI dan User Experience (Fase 5)
  - Create landing page dengan prominent "Start AR" button
  - Implement placement mode instructions dan visual guidance
  - Add game mode selection menu (VS AI / Multiplayer)
  - _Requirements: 9.2, 9.3, 9.4_

- [ ] 9.1 Implement AR-optimized UI system
  - Create transparent UI elements yang tidak menghalangi camera view
  - Add hand tracking status indicator dengan real-time updates
  - Implement minimal UI during gameplay untuk better immersion
  - _Requirements: 9.1, 9.6, 9.7_

- [ ]\* 9.2 Write property tests untuk UI system
  - **Property 15: Hand Tracking Status Indication**
  - **Validates: Requirements 8.7**
  - **Property 16: UI Transparency and Minimalism**
  - **Validates: Requirements 9.1, 9.7**

- [ ] 9.3 Implement error handling dan compatibility messaging
  - Add WebXR support detection dengan informative error messages
  - Create device compatibility information dan troubleshooting guides
  - Implement graceful fallback untuk unsupported features
  - _Requirements: 8.2, 8.4, 8.5, 8.6_

- [ ] 10. Implement Audio System
  - Setup Three.js AudioListener untuk spatial audio
  - Create audio effects untuk ball-racket, ball-table, dan scoring events
  - Add volume controls dan mute functionality
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

- [ ]\* 10.1 Write property tests untuk audio system
  - **Property 17: Audio Collision Feedback**
  - **Validates: Requirements 10.1, 10.2, 10.3**
  - **Property 18: Audio Performance Optimization**
  - **Validates: Requirements 10.5, 10.6**

- [ ] 11. Implement Performance Optimization
  - Add adaptive quality system dengan automatic LOD adjustment
  - Implement object pooling untuk memory management
  - Create performance monitoring dengan FPS tracking
  - _Requirements: 7.1, 7.3, 7.4, 7.5, 7.6_

- [ ]\* 11.1 Write property test untuk performance adaptation
  - **Property 14: Performance Adaptation**
  - **Validates: Requirements 7.4, 7.5**

- [ ] 12. Create 3D Assets dan Visual Polish
  - Replace placeholder geometries dengan proper low-poly models
  - Add improved materials, textures, dan lighting
  - Implement visual effects untuk ball trails dan impact feedback
  - _Requirements: 7.2_

- [ ]\* 12.1 Write unit tests untuk asset management
  - Test asset loading, caching, dan disposal
  - Test memory usage optimization
  - _Requirements: 7.6_

- [ ] 13. Final Integration dan Testing
  - Integrate all systems dengan comprehensive end-to-end testing
  - Perform cross-browser compatibility testing
  - Optimize bundle size dan loading performance
  - _Requirements: All requirements integration_

- [ ]\* 13.1 Write integration tests
  - Test complete gameplay flows (placement → game → scoring → restart)
  - Test multiplayer connection dan synchronization
  - Test fallback systems dan error recovery
  - _Requirements: All requirements_

- [ ] 14. Final Checkpoint - Complete System
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at major milestones
- Property tests validate universal correctness properties with 100+ iterations
- Unit tests validate specific examples, edge cases, dan error conditions
- Implementation follows the 5-phase roadmap untuk systematic development
- Focus on mobile performance optimization throughout development
- WebXR hand tracking is primary control dengan touch fallback
- Multiplayer uses P2P architecture dengan authoritative host pattern
