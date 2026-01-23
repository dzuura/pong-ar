import { defineConfig } from 'vite'

export default defineConfig({
    server: {
        host: true, // Allow external connections for mobile testing
        port: 3000,
        // https: {
        //     // For WebXR compatibility
        // }
    },
    build: {
        target: 'es2020',
        rollupOptions: {
            output: {
                manualChunks: {
                    'three': ['three'],
                    'physics': ['cannon-es'],
                    'networking': ['peerjs']
                }
            }
        }
    },
    optimizeDeps: {
        include: ['three', 'cannon-es', 'peerjs']
    }
})