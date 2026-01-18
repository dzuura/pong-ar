// Jest setup file for Web AR Ping Pong tests

// Mock WebXR APIs (not available in jsdom)
Object.defineProperty(navigator, 'xr', {
    value: {
        isSessionSupported: jest.fn().mockResolvedValue(false),
        requestSession: jest.fn().mockRejectedValue(new Error('WebXR not supported in test environment'))
    },
    writable: true
})

// Mock WebGL context for Three.js with comprehensive implementation
const mockWebGLContext = {
    canvas: document.createElement('canvas'),

    // Extensions
    getExtension: jest.fn().mockImplementation((name: string) => {
        const extensions: Record<string, any> = {
            'WEBGL_debug_renderer_info': {
                UNMASKED_RENDERER_WEBGL: 37446,
                UNMASKED_VENDOR_WEBGL: 37445
            },
            'OES_texture_float': {},
            'OES_texture_half_float': {},
            'WEBGL_depth_texture': {},
            'EXT_texture_filter_anisotropic': {
                MAX_TEXTURE_MAX_ANISOTROPY_EXT: 34047,
                TEXTURE_MAX_ANISOTROPY_EXT: 34046
            },
            'WEBGL_compressed_texture_s3tc': {},
            'WEBGL_lose_context': {
                loseContext: jest.fn(),
                restoreContext: jest.fn()
            }
        }
        return extensions[name] || null
    }),

    // Parameters
    getParameter: jest.fn().mockImplementation((param: number) => {
        const params: Record<number, any> = {
            37445: 'Mock Vendor', // UNMASKED_VENDOR_WEBGL
            37446: 'Mock Renderer', // UNMASKED_RENDERER_WEBGL
            7938: 'WebGL 1.0', // VERSION
            35724: 'WebGL GLSL ES 1.0', // SHADING_LANGUAGE_VERSION
            3379: 4096, // MAX_TEXTURE_SIZE
            34047: 16, // MAX_TEXTURE_MAX_ANISOTROPY_EXT
            34076: 32, // MAX_VERTEX_ATTRIBS
            36347: 16, // MAX_VARYING_VECTORS
            36348: 1024, // MAX_VERTEX_UNIFORM_VECTORS
            36349: 1024, // MAX_FRAGMENT_UNIFORM_VECTORS
            34930: 16, // MAX_VERTEX_TEXTURE_IMAGE_UNITS
            34852: 16, // MAX_TEXTURE_IMAGE_UNITS
            35661: 16, // MAX_COMBINED_TEXTURE_IMAGE_UNITS
            3386: new Int32Array([4096, 4096]), // MAX_VIEWPORT_DIMS
            33901: new Float32Array([1, 1]), // ALIASED_POINT_SIZE_RANGE
            33902: new Float32Array([1, 1]) // ALIASED_LINE_WIDTH_RANGE
        }
        return params[param] || 0
    }),

    // Shader operations
    createShader: jest.fn().mockReturnValue({ id: Math.random() }),
    shaderSource: jest.fn(),
    compileShader: jest.fn(),
    getShaderParameter: jest.fn().mockReturnValue(true),
    getShaderInfoLog: jest.fn().mockReturnValue(''),
    deleteShader: jest.fn(),

    // Program operations
    createProgram: jest.fn().mockReturnValue({ id: Math.random() }),
    attachShader: jest.fn(),
    linkProgram: jest.fn(),
    getProgramParameter: jest.fn().mockReturnValue(true),
    getProgramInfoLog: jest.fn().mockReturnValue(''),
    useProgram: jest.fn(),
    deleteProgram: jest.fn(),

    // Buffer operations
    createBuffer: jest.fn().mockReturnValue({ id: Math.random() }),
    bindBuffer: jest.fn(),
    bufferData: jest.fn(),
    bufferSubData: jest.fn(),
    deleteBuffer: jest.fn(),

    // Vertex attributes
    enableVertexAttribArray: jest.fn(),
    disableVertexAttribArray: jest.fn(),
    vertexAttribPointer: jest.fn(),
    getAttribLocation: jest.fn().mockReturnValue(0),

    // Uniforms
    getUniformLocation: jest.fn().mockReturnValue({ id: Math.random() }),
    uniform1f: jest.fn(),
    uniform2f: jest.fn(),
    uniform3f: jest.fn(),
    uniform4f: jest.fn(),
    uniform1i: jest.fn(),
    uniform2i: jest.fn(),
    uniform3i: jest.fn(),
    uniform4i: jest.fn(),
    uniformMatrix2fv: jest.fn(),
    uniformMatrix3fv: jest.fn(),
    uniformMatrix4fv: jest.fn(),

    // Texture operations
    createTexture: jest.fn().mockReturnValue({ id: Math.random() }),
    bindTexture: jest.fn(),
    texImage2D: jest.fn(),
    texSubImage2D: jest.fn(),
    texParameteri: jest.fn(),
    texParameterf: jest.fn(),
    generateMipmap: jest.fn(),
    activeTexture: jest.fn(),
    deleteTexture: jest.fn(),

    // Framebuffer operations
    createFramebuffer: jest.fn().mockReturnValue({ id: Math.random() }),
    bindFramebuffer: jest.fn(),
    framebufferTexture2D: jest.fn(),
    framebufferRenderbuffer: jest.fn(),
    checkFramebufferStatus: jest.fn().mockReturnValue(36053), // FRAMEBUFFER_COMPLETE
    deleteFramebuffer: jest.fn(),

    // Renderbuffer operations
    createRenderbuffer: jest.fn().mockReturnValue({ id: Math.random() }),
    bindRenderbuffer: jest.fn(),
    renderbufferStorage: jest.fn(),
    deleteRenderbuffer: jest.fn(),

    // Drawing operations
    drawArrays: jest.fn(),
    drawElements: jest.fn(),

    // State management
    clear: jest.fn(),
    clearColor: jest.fn(),
    clearDepth: jest.fn(),
    clearStencil: jest.fn(),
    enable: jest.fn(),
    disable: jest.fn(),
    viewport: jest.fn(),
    scissor: jest.fn(),
    depthFunc: jest.fn(),
    depthMask: jest.fn(),
    depthRange: jest.fn(),
    blendFunc: jest.fn(),
    blendFuncSeparate: jest.fn(),
    blendEquation: jest.fn(),
    blendEquationSeparate: jest.fn(),
    cullFace: jest.fn(),
    frontFace: jest.fn(),
    lineWidth: jest.fn(),
    polygonOffset: jest.fn(),

    // WebGL constants
    VERTEX_SHADER: 35633,
    FRAGMENT_SHADER: 35632,
    ARRAY_BUFFER: 34962,
    ELEMENT_ARRAY_BUFFER: 34963,
    STATIC_DRAW: 35044,
    DYNAMIC_DRAW: 35048,
    STREAM_DRAW: 35040,
    TRIANGLES: 4,
    TRIANGLE_STRIP: 5,
    TRIANGLE_FAN: 6,
    LINES: 1,
    LINE_STRIP: 3,
    LINE_LOOP: 2,
    POINTS: 0,
    UNSIGNED_BYTE: 5121,
    UNSIGNED_SHORT: 5123,
    UNSIGNED_INT: 5125,
    BYTE: 5120,
    SHORT: 5122,
    INT: 5124,
    FLOAT: 5126,
    RGBA: 6408,
    RGB: 6407,
    ALPHA: 6406,
    LUMINANCE: 6409,
    LUMINANCE_ALPHA: 6410,
    TEXTURE_2D: 3553,
    TEXTURE_CUBE_MAP: 34067,
    TEXTURE_MAG_FILTER: 10240,
    TEXTURE_MIN_FILTER: 10241,
    TEXTURE_WRAP_S: 10242,
    TEXTURE_WRAP_T: 10243,
    LINEAR: 9729,
    NEAREST: 9728,
    LINEAR_MIPMAP_LINEAR: 9987,
    LINEAR_MIPMAP_NEAREST: 9985,
    NEAREST_MIPMAP_LINEAR: 9986,
    NEAREST_MIPMAP_NEAREST: 9984,
    CLAMP_TO_EDGE: 33071,
    MIRRORED_REPEAT: 33648,
    REPEAT: 10497,
    DEPTH_TEST: 2929,
    DEPTH_COMPONENT: 6402,
    DEPTH_COMPONENT16: 33189,
    STENCIL_TEST: 2960,
    CULL_FACE: 2884,
    BLEND: 3042,
    DITHER: 3024,
    POLYGON_OFFSET_FILL: 32823,
    SAMPLE_ALPHA_TO_COVERAGE: 32926,
    SAMPLE_COVERAGE: 32928,
    SCISSOR_TEST: 3089,
    COLOR_BUFFER_BIT: 16384,
    DEPTH_BUFFER_BIT: 256,
    STENCIL_BUFFER_BIT: 1024,
    FRAMEBUFFER: 36160,
    RENDERBUFFER: 36161,
    COLOR_ATTACHMENT0: 36064,
    DEPTH_ATTACHMENT: 36096,
    STENCIL_ATTACHMENT: 36128,
    DEPTH_STENCIL_ATTACHMENT: 33306,
    FRAMEBUFFER_COMPLETE: 36053,
    TEXTURE0: 33984,
    TEXTURE1: 33985,
    TEXTURE2: 33986,
    TEXTURE3: 33987,
    TEXTURE4: 33988,
    TEXTURE5: 33989,
    TEXTURE6: 33990,
    TEXTURE7: 33991
}

// Mock HTMLCanvasElement.getContext
HTMLCanvasElement.prototype.getContext = jest.fn().mockImplementation((contextType) => {
    if (contextType === 'webgl' || contextType === 'webgl2') {
        return mockWebGLContext
    }
    if (contextType === '2d') {
        return {
            fillRect: jest.fn(),
            clearRect: jest.fn(),
            getImageData: jest.fn(),
            putImageData: jest.fn(),
            createImageData: jest.fn(),
            setTransform: jest.fn(),
            drawImage: jest.fn(),
            save: jest.fn(),
            restore: jest.fn(),
            beginPath: jest.fn(),
            moveTo: jest.fn(),
            lineTo: jest.fn(),
            closePath: jest.fn(),
            stroke: jest.fn(),
            fill: jest.fn()
        }
    }
    return null
})

    // Mock requestAnimationFrame
    ; (globalThis as any).requestAnimationFrame = jest.fn((callback: FrameRequestCallback) => {
        return setTimeout(callback, 16) // ~60fps
    })

    ; (globalThis as any).cancelAnimationFrame = jest.fn((id: number) => {
        clearTimeout(id)
    })

// Mock performance API
Object.defineProperty(globalThis, 'performance', {
    value: {
        now: jest.fn(() => Date.now()),
        memory: {
            usedJSHeapSize: 1000000,
            totalJSHeapSize: 2000000,
            jsHeapSizeLimit: 4000000
        }
    }
})

// Mock window dimensions
Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: 1024
})

Object.defineProperty(window, 'innerHeight', {
    writable: true,
    configurable: true,
    value: 768
})

Object.defineProperty(window, 'devicePixelRatio', {
    writable: true,
    configurable: true,
    value: 1
})

// Mock addEventListener for window resize
window.addEventListener = jest.fn()
window.removeEventListener = jest.fn()

// Console setup for cleaner test output
const originalConsoleError = console.error
console.error = (...args) => {
    // Suppress Three.js WebGL warnings in tests
    if (args[0] && typeof args[0] === 'string' &&
        (args[0].includes('WebGL') || args[0].includes('THREE'))) {
        return
    }
    originalConsoleError.apply(console, args)
}

console.log('🧪 Test environment setup complete')