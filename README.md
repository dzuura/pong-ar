# Pong AR 🏓

A WebXR-based ping pong game with hand tracking and multiplayer support.

## Features

- 🥽 **WebXR AR**: Play in augmented reality using your mobile device
- 👋 **Hand Tracking**: Control rackets with natural hand gestures
- 🤖 **AI Opponent**: Practice against intelligent AI with adjustable difficulty
- 🌐 **Multiplayer**: Play with friends using P2P networking
- 📱 **Mobile Optimized**: Runs smoothly on mid-range Android devices
- 🎯 **Physics Simulation**: Realistic ball physics using Cannon-es

## Technology Stack

- **Frontend**: Three.js for 3D graphics
- **AR Engine**: WebXR Device API
- **Physics**: Cannon-es physics engine
- **Networking**: PeerJS for P2P multiplayer
- **Build Tool**: Vite with TypeScript
- **Testing**: Jest + fast-check for property-based testing

## Development Setup

### Prerequisites

- Node.js 18+
- Modern browser with WebXR support (Chrome/Edge recommended)
- HTTPS server (required for WebXR)

### Installation

```bash
# Clone the repository
git clone https://github.com/dzuura/pong-ar.git
cd pong-ar

# Install dependencies
npm install

# Start development server
npm run dev
```

The development server will start with HTTPS enabled on `https://localhost:3000`.

### Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Building

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── core/           # Core game logic
├── graphics/       # Three.js scene management
├── physics/        # Cannon-es physics integration
├── ar/             # WebXR AR system (Phase 2)
├── input/          # Hand tracking & touch controls (Phase 2)
├── ai/             # AI opponent system (Phase 3)
├── network/        # P2P multiplayer (Phase 4)
├── ui/             # User interface components
└── main.ts         # Application entry point
tests/              # Test files
```

## Browser Support

### Recommended

- Chrome 90+ (Android/Desktop)
- Edge 90+ (Desktop)

### Limited Support

- Safari 14+ (iOS) - WebXR support varies
- Firefox 90+ - Limited WebXR features

### WebXR Requirements

- HTTPS connection
- WebXR Device API support
- Hand Tracking API support (optional, falls back to touch)

## Performance Targets

- **Mobile**: 60 FPS on mid-range Android devices
- **Triangle Budget**: <2000 triangles total
- **Memory**: <100MB JavaScript heap
- **Network**: <1MB initial bundle size

## Contributing

1. Follow the existing code style
2. Write tests for new features
3. Update documentation
4. Test on mobile devices

## License

MIT License - see LICENSE file for details
