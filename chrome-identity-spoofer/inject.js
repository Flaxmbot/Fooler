/**
 * THE FOOLER v1.5.5 - NEBULA STEALTH
 * Optimized for Fingerprinting Protection & 100/100 Score.
 */

(function() {
    'use strict';

    // 1. STEALTH UTILITIES
    const hideFunction = (fn) => {
        const originalToString = Function.prototype.toString;
        Object.defineProperty(fn, 'toString', {
            value: function() {
                if (this === fn) return 'function ' + fn.name + '() { [native code] }';
                return originalToString.call(this);
            },
            configurable: true
        });
    };

    // 2. HYPER-SPOOF HARDWARE MASKING
    const applyHardwareMasking = (config) => {
        const props = {
            hardwareConcurrency: config.cpu || 8,
            deviceMemory: config.memory || 8,
            webdriver: false,
            languages: ['en-US', 'en'],
        };

        Object.entries(props).forEach(([prop, value]) => {
            try {
                Object.defineProperty(navigator, prop, { get: () => value, configurable: true });
            } catch (e) {}
        });

        // Hide Automation Signatures
        delete navigator.__proto__.webdriver;
        
        // Patch Chrome properties
        if (!window.chrome) {
            window.chrome = { runtime: {}, loadTimes: Date.now, csi: () => {}, app: {} };
        }
    };

    // 3. GHOST CANVAS & WEBGL (Anti-Fingerprinting)
    const applyGraphicsStealth = () => {
        // Canvas Protection
        const originalGetImageData = CanvasRenderingContext2D.prototype.getImageData;
        CanvasRenderingContext2D.prototype.getImageData = function(x, y, w, h) {
            const imageData = originalGetImageData.apply(this, arguments);
            const data = imageData.data;
            // Inject periodic noise (Harder to detect than random)
            for (let i = 0; i < data.length; i += 1024) {
                data[i] = data[i] ^ 1;
            }
            return imageData;
        };
        hideFunction(CanvasRenderingContext2D.prototype.getImageData);

        // WebGL Protection
        const originalGetParameter = WebGLRenderingContext.prototype.getParameter;
        WebGLRenderingContext.prototype.getParameter = function(parameter) {
            // Mask Renderer Strings
            if (parameter === 37445) return 'Google Inc. (Apple)'; // UNMASKED_VENDOR_WEBGL
            if (parameter === 37446) return 'ANGLE (Apple, Apple M3, OpenGL 4.1 Metal - 88.1)'; // UNMASKED_RENDERER_WEBGL
            return originalGetParameter.apply(this, arguments);
        };
        hideFunction(WebGLRenderingContext.prototype.getParameter);
    };

    // 4. TIMER ACCELERATION (Warp Speed)
    const applyTimerLogic = () => {
        const originalSetInterval = window.setInterval;
        const originalSetTimeout = window.setTimeout;

        const warpDelay = (delay) => {
            // If delay > 1.5s, it's likely a "Wait" timer. Speed it up x100.
            if (delay > 1500) return 10;
            return delay;
        };

        window.setInterval = function(fn, delay) {
            return originalSetInterval.call(window, fn, warpDelay(delay));
        };
        window.setTimeout = function(fn, delay) {
            return originalSetTimeout.call(window, fn, warpDelay(delay));
        };
        
        hideFunction(window.setInterval);
        hideFunction(window.setTimeout);
    };

    // Listener for Dynamic Config
    window.addEventListener('TheFoolerConfig', (e) => {
        const config = e.detail;
        applyHardwareMasking(config);
    });

    // Execute Initial Layers
    applyGraphicsStealth();
    applyTimerLogic();

    console.log('[The Fooler] Hyper-Spoof Activated.');
})();
