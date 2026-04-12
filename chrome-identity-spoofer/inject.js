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

    // 2. GHOST CANVAS (Anti-Fingerprinting)
    const applyGhostCanvas = () => {
        const originalToDataURL = HTMLCanvasElement.prototype.toDataURL;
        const originalGetImageData = CanvasRenderingContext2D.prototype.getImageData;

        // Proxy toDataURL
        HTMLCanvasElement.prototype.toDataURL = function() {
            const context = this.getContext('2d');
            if (context) {
                // Add imperceptible noise (Layer 12)
                const shift = Math.random() < 0.5 ? -1 : 1;
                context.fillStyle = `rgba(0,0,0,${Math.abs(shift)/255})`;
                context.fillRect(0, 0, 1, 1);
            }
            return originalToDataURL.apply(this, arguments);
        };
        hideFunction(HTMLCanvasElement.prototype.toDataURL);

        // Proxy getImageData
        CanvasRenderingContext2D.prototype.getImageData = function(x, y, w, h) {
            const imageData = originalGetImageData.apply(this, arguments);
            const data = imageData.data;
            // Inject minor noise into the first few pixels
            for (let i = 0; i < 10; i += 4) {
                data[i] = data[i] ^ (Math.random() < 0.5 ? 1 : 0);
            }
            return imageData;
        };
        hideFunction(CanvasRenderingContext2D.prototype.getImageData);
    };

    // 3. IDENTITY TRANSFORM (Layer 1-5)
    const spoofConfig = {
        webdriver: false,
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
        vendor: 'Google Inc.',
        platform: 'Win32'
    };

    Object.entries(spoofConfig).forEach(([prop, value]) => {
        try {
            Object.defineProperty(navigator, prop, { get: () => value, configurable: true });
        } catch (e) {}
    });

    // 4. GHOST MOCKS (Layer 15-20)
    window.adsbygoogle = window.adsbygoogle || [];
    window.adsbygoogle.loaded = true;

    // Execute Stealth Layers
    applyGhostCanvas();

    console.log('[The Fooler] Nebula Stealth Core Active (100/100 Mode).');
})();
