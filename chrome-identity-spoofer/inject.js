/**
 * THE FOOLER v3.1.0 - ELITE COMPATIBILITY CORE
 * Universal Ghost Engine, Advanced Anti-Detection, and Zero-Leak Identity.
 * Profile data is received from content.js via TheFoolerConfig event.
 */

(function() {
    'use strict';

    // Global Error Resilience
    window.addEventListener('error', (e) => {
        if (e.filename && e.filename.includes('inject.js')) {
            console.error('[The Fooler] Internal Injection Error:', e.message);
            e.preventDefault();
        }
    }, true);

    // Active profile data — populated from content.js (single source: background.js PROFILES)
    let activeProfile = null;

    const hideFunction = (fn) => {
        const originalToString = Function.prototype.toString;
        try {
            Object.defineProperty(fn, 'toString', {
                value: function() {
                    if (this === fn) return 'function ' + (fn.name || '') + '() { [native code] }';
                    return originalToString.call(this);
                },
                configurable: true, enumerable: false, writable: true
            });
        } catch(e) {}
    };

    const safeDelete = (obj, prop) => {
        try {
            const desc = Object.getOwnPropertyDescriptor(obj, prop);
            if (!desc) return;
            if (desc.configurable) {
                delete obj[prop];
            } else if (desc.writable) {
                obj[prop] = undefined;
            }
        } catch (e) {}
    };

    const applyEliteStealth = (config) => {
        activeProfile = config.profileData;
        if (!activeProfile) {
            console.warn('[The Fooler] No profile data received, skipping stealth.');
            return;
        }
        const s = activeProfile.screen;

        // A. Navigator & Global Sanitization
        const navProps = {
            userAgent: activeProfile.ua,
            appVersion: activeProfile.ua.replace('Mozilla/', ''),
            platform: activeProfile.platform,
            vendor: activeProfile.vendor,
            oscpu: activeProfile.oscpu,
            hardwareConcurrency: activeProfile.cpu || 8,
            deviceMemory: activeProfile.memory || 8,
            maxTouchPoints: activeProfile.platform === 'iPhone' || activeProfile.platform === 'Linux armv8l' ? 5 : 0,
            language: activeProfile.tz.includes('London') ? 'en-GB' : 'en-US',
            languages: activeProfile.tz.includes('London') ? ['en-GB', 'en'] : ['en-US', 'en'],
            webdriver: undefined
        };

        Object.entries(navProps).forEach(([prop, val]) => {
            try {
                if (prop === 'webdriver') {
                    safeDelete(Navigator.prototype, 'webdriver');
                    Object.defineProperty(Navigator.prototype, prop, { get: () => false, configurable: true, enumerable: true });
                } else {
                    Object.defineProperty(Navigator.prototype, prop, { get: () => val, configurable: true, enumerable: true });
                }
            } catch(e) {}
        });

        // Mock Plugins & MimeTypes (Chrome-only)
        if (activeProfile.isChrome) {
            const mockPlugins = [
                { name: 'PDF Viewer', filename: 'internal-pdf-viewer', description: 'Portable Document Format' },
                { name: 'Chrome PDF Viewer', filename: 'internal-pdf-viewer', description: 'Portable Document Format' },
                { name: 'Chromium PDF Viewer', filename: 'internal-pdf-viewer', description: 'Portable Document Format' },
                { name: 'Microsoft Edge PDF Viewer', filename: 'internal-pdf-viewer', description: 'Portable Document Format' },
                { name: 'WebKit built-in PDF', filename: 'internal-pdf-viewer', description: 'Portable Document Format' }
            ];
            Object.defineProperty(navigator, 'plugins', {
                get: () => {
                    const p = mockPlugins.map(plugin => {
                        const obj = Object.create(Plugin.prototype);
                        Object.defineProperties(obj, {
                            name: { value: plugin.name },
                            filename: { value: plugin.filename },
                            description: { value: plugin.description },
                            length: { value: 0 }
                        });
                        return obj;
                    });
                    p.refresh = () => {};
                    p.item = (i) => p[i];
                    p.namedItem = (n) => p.find(pl => pl.name === n);
                    return p;
                },
                configurable: true
            });
            Object.defineProperty(navigator, 'mimeTypes', {
                get: () => {
                    const m = [{ type: 'application/pdf', suffixes: 'pdf', description: 'Portable Document Format' }];
                    m.item = (i) => m[i];
                    m.namedItem = (n) => m.find(mi => mi.type === n);
                    return m;
                },
                configurable: true
            });
        }

        // Permissions API Mock
        const originalQuery = typeof Permissions !== 'undefined' ? Permissions.prototype.query : null;
        if (originalQuery) {
            Permissions.prototype.query = function(query) {
                return (query && query.name === 'notifications')
                    ? Promise.resolve({ state: 'prompt', onchange: null })
                    : originalQuery.apply(this, arguments);
            };
            hideFunction(Permissions.prototype.query);
        }

        // Global Scrub (Full Identity Isolation for non-Chrome)
        if (!activeProfile.isChrome) {
            safeDelete(window, 'chrome');
            safeDelete(window, 'opr');
            safeDelete(window, 'styleMedia');
        }

        // B. Timezone & Locale Sync
        const originalResolvedOptions = Intl.DateTimeFormat.prototype.resolvedOptions;
        Intl.DateTimeFormat.prototype.resolvedOptions = function() {
            const options = originalResolvedOptions.call(this);
            options.timeZone = activeProfile.tz || 'America/New_York';
            options.locale = navProps.language;
            return options;
        };
        hideFunction(Intl.DateTimeFormat.prototype.resolvedOptions);

        if (config.isTrusted) return;

        // C. Screen & MatchMedia Consistency
        const screenProps = {
            width: s.w, height: s.h,
            availWidth: s.aw, availHeight: s.ah,
            colorDepth: 24, pixelDepth: 24
        };
        Object.entries(screenProps).forEach(([prop, val]) => {
            Object.defineProperty(Screen.prototype, prop, { get: () => val, configurable: true });
        });

        const originalMatchMedia = window.matchMedia;
        window.matchMedia = function(query) {
            const mql = originalMatchMedia.call(window, query);
            if (query.includes('width') || query.includes('height')) {
                Object.defineProperty(mql, 'matches', {
                    get: () => {
                        if (query.includes('max-width')) return s.w <= parseInt(query.match(/\d+/)[0]);
                        if (query.includes('min-width')) return s.w >= parseInt(query.match(/\d+/)[0]);
                        return true;
                    },
                    configurable: true
                });
            }
            return mql;
        };
        hideFunction(window.matchMedia);
    };

    const applyAntiAdblockNeutering = () => {
        // Advanced Anti-Adblock Neutering for Cuttlinks/Cuty.io/Vhit
        const hostname = window.location.hostname;
        const isShortlinkSite = hostname.includes('cuty.io') || hostname.includes('cuttlinks.com') || hostname.includes('vhit.io') || hostname.includes('2short.club');
        
        if (isShortlinkSite) {
            // 1. Mock vhit detection system (used by cuttlinks)
            const vhitMock = {
                detectAdblock: () => false,
                isMobile: () => false,
                initialized: true,
                ready: true,
                loaded: true,
                get: (k) => k === 'adblock' ? false : undefined,
                check: () => false,
                verify: () => true,
                status: 'clean'
            };
            
            try {
                Object.defineProperty(window, 'vhit', {
                    get: () => new Proxy(vhitMock, {
                        get: (target, prop) => {
                            const val = target[prop];
                            if (typeof val === 'function') return val.bind(target);
                            if (prop === '_0xbcf' || prop === 'ab') return false;
                            if (prop === 'initialized' || prop === 'ready') return true;
                            return val !== undefined ? val : (() => false);
                        }
                    }),
                    set: () => true,
                    configurable: false
                });
            } catch(e) {}

            // 2. Mock FuckAdBlock / BlockAdBlock detection libraries
            const fakeDetector = {
                on: () => fakeDetector,
                onDetected: () => fakeDetector,
                onNotDetected: () => fakeDetector,
                setOption: () => fakeDetector,
                check: () => fakeDetector,
                emitEvent: () => true,
                clearEvent: () => true,
                _callbacks: {}
            };
            
            ['fuckAdBlock', 'FuckAdBlock', 'blockAdBlock', 'BlockAdBlock', 'sniffAdBlock', 'SniffAdBlock'].forEach(name => {
                try {
                    Object.defineProperty(window, name, {
                        get: () => fakeDetector,
                        set: () => true,
                        configurable: false
                    });
                } catch(e) {}
            });

            const shadowQuerySelectorAll = (query, root = document) => {
                const results = Array.from(root.querySelectorAll(query) || []);
                const shadowRoots = Array.from(root.querySelectorAll('*')).map(el => el.shadowRoot).filter(Boolean);
                shadowRoots.forEach(sr => results.push(...shadowQuerySelectorAll(query, sr)));
                return results;
            };

            // 3. Bait element protection - prevent detection via hidden ad divs
            const protectBaitElements = () => {
                const baitSelectors = [
                    '.ad', '.ads', '.adsbox', '.ad-placement', '.ad-container',
                    '#ad', '#ads', '[id*="google_ads"]', '[class*="google_ads"]',
                    '.adsbygoogle', '.ad-zone', '.banner-ad'
                ];
                
                baitSelectors.forEach(selector => {
                    try {
                        shadowQuerySelectorAll(selector).forEach(el => {
                            // Make bait elements appear "loaded" but invisible to user
                            if (el.offsetHeight === 0 || el.offsetWidth === 0) {
                                el.style.cssText = 'position:absolute!important;left:-9999px!important;width:1px!important;height:1px!important;display:block!important;visibility:visible!important;';
                            }
                        });
                    } catch(e) {}
                });
            };

            // 4. Advanced popup killer with mutation observer
            const killPopups = () => {
                const selectors = [
                    'iframe[style*="z-index: 2147483647"]',
                    'div[id*="ad-"]', 'div[class*="popup"]',
                    'div[style*="position: fixed"][style*="z-index"]',
                    '[id*="overlay"]', '[class*="overlay"]',
                    '[id*="modal"]', '[class*="modal"]',
                    '.mgline-cover-link', '[class*="cover-link"]'
                ];
                
                selectors.forEach(sel => {
                    shadowQuerySelectorAll(sel).forEach(el => {
                        const style = window.getComputedStyle(el);
                        const z = parseInt(style.zIndex);
                        const isFixed = style.position === 'fixed' || style.position === 'absolute';
                        
                        // Aggressive check for full-screen overlays
                        const isFullScreen = (el.offsetWidth > window.innerWidth * 0.7 && el.offsetHeight > window.innerHeight * 0.7);
                        if ((z > 100 || isFixed) && isFullScreen) {
                            el.style.display = 'none';
                            el.style.pointerEvents = 'none';
                            setTimeout(() => { if (el.parentNode) el.remove(); }, 100);
                        }
                    });
                });
            };

            // 5. Storage manipulation - force clean state
            try {
                window.localStorage.setItem('ab_active', '0');
                window.localStorage.setItem('adblock', 'false');
                window.localStorage.setItem('adblock_detected', 'false');
                window.sessionStorage.setItem('ab_active', '0');
                window.sessionStorage.setItem('adblock', 'false');
            } catch(e) {}

            // 6. Auto-click continue buttons (for cuttlinks specifically)
            const autoClickContinue = () => {
                const buttonSelectors = [
                    'button[id*="continue"]', 'button[class*="continue"]',
                    'a[id*="continue"]', 'a[class*="continue"]',
                    'button:contains("Continue")', 'a:contains("Continue")',
                    'input[type="submit"][value*="Continue"]'
                ];
                
                buttonSelectors.forEach(sel => {
                    try {
                        document.querySelectorAll(sel).forEach(btn => {
                            const text = (btn.textContent || btn.value || '').toLowerCase();
                            if (text.includes('continue') || text.includes('proceed') || text.includes('next')) {
                                if (!btn.disabled && btn.offsetHeight > 0) {
                                    btn.style.display = '';
                                    btn.style.visibility = 'visible';
                                    btn.style.opacity = '1';
                                    btn.removeAttribute('disabled');
                                }
                            }
                        });
                    } catch(e) {}
                });
            };

            // Run protection loops
            setInterval(protectBaitElements, 500);
            setInterval(killPopups, 800);
            setInterval(autoClickContinue, 1000);
            
            // Mutation observer for dynamic content
            const observer = new MutationObserver(() => {
                protectBaitElements();
                killPopups();
            });
            observer.observe(document.body || document.documentElement, { 
                childList: true, 
                subtree: true 
            });

            console.log('[The Fooler] Elite Anti-Adblock Neutering Active.');
        }
    };

    /**
     * GHOST DOM ENGINE v1.0
     * Keeps ads in the DOM (satisfies "is element loaded" checks) but renders them invisible/unclickable.
     */
    const applyGhostDOM = (isTrusted) => {
        if (isTrusted) return;
        const styleId = 'fooler-ghost-dom-styles';
        if (document.getElementById(styleId)) return;

        const style = document.createElement('style');
        style.id = styleId;
        style.innerHTML = `
            .fooler-ghost-hidden {
                opacity: 0.0001 !important;
                pointer-events: none !important;
                position: absolute !important;
                z-index: -1 !important;
                visibility: visible !important;
                display: block !important;
                width: 1px !important;
                height: 1px !important;
                overflow: hidden !important;
                transform: scale(0.001) !important;
            }
            [id*="ad-"], [class*="ad-"], .adsbygoogle, ins.adsbygoogle,
            [id*="netpub"], [class*="netpub"], [id*="clever-core"], [class*="clever-core"] {
                opacity: 0.0001 !important;
                pointer-events: none !important;
                visibility: visible !important;
                display: block !important;
            }
        `;
        (document.head || document.documentElement).appendChild(style);
        console.log('[The Fooler] GhostDOM Engine Active.');
    };

    /**
     * CLICK SHIELD PRO v1.0
     * Specifically neutralizes transparent overlays and click-jacking layers.
     * Only active on known redirect-heavy sites — not globally.
     */
    const applyClickShieldPro = (isTrusted) => {
        if (isTrusted) return;

        const hostname = window.location.hostname;
        const isRedirectHeavy = hostname.includes('cuttlinks') || hostname.includes('cuty.io') || hostname.includes('vhit.io') || hostname.includes('linkvertise') || hostname.includes('adfoc') || hostname.includes('2short.club');

        // 1. Click-jacking protection
        window.addEventListener('click', (e) => {
            if (!isRedirectHeavy) return;
            const el = e.target;
            const style = window.getComputedStyle(el);

            const isTransparent = style.backgroundColor === 'rgba(0, 0, 0, 0)' || parseFloat(style.opacity) < 0.1;
            const isFullScreen = parseInt(style.width) >= window.innerWidth * 0.8 && parseInt(style.height) >= window.innerHeight * 0.8;
            const isFixed = style.position === 'fixed' || style.position === 'absolute';
            const highZIndex = parseInt(style.zIndex) > 100000;

            if ((isTransparent || highZIndex) && isFullScreen && isFixed) {
                console.log('[The Fooler] Click Shield Pro: Blocked overlay click-jack.');
                e.preventDefault();
                e.stopImmediatePropagation();
                el.style.pointerEvents = 'none';
                el.style.display = 'none';
                setTimeout(() => { if (el.parentNode) el.remove(); }, 50);
                return false;
            }
        }, true);

        // 2. Intercept suspicious event listeners
        if (isRedirectHeavy) {
            const originalAddEventListener = EventTarget.prototype.addEventListener;
            EventTarget.prototype.addEventListener = function(type, listener, options) {
                if (type === 'mousedown' || type === 'mouseup' || type === 'pointerdown' || type === 'touchstart') {
                    try {
                        const listenerStr = String(listener);
                        // Block listeners that open popups or redirect
                        if (listenerStr.includes('window.open') || 
                            listenerStr.includes('location.href') || 
                            listenerStr.includes('location.replace') ||
                            listenerStr.includes('_blank')) {
                            console.log('[The Fooler] Blocked suspicious redirect listener:', type);
                            return;
                        }
                    } catch(e) {}
                }
                return originalAddEventListener.apply(this, arguments);
            };
            hideFunction(EventTarget.prototype.addEventListener);

            // 3. Block document.write injections (often used for ad injection)
            const originalWrite = document.write;
            const originalWriteln = document.writeln;
            document.write = function(content) {
                if (typeof content === 'string' && (content.includes('<iframe') || content.includes('window.open'))) {
                    console.log('[The Fooler] Blocked malicious document.write');
                    return;
                }
                return originalWrite.apply(this, arguments);
            };
            document.writeln = function(content) {
                if (typeof content === 'string' && (content.includes('<iframe') || content.includes('window.open'))) {
                    console.log('[The Fooler] Blocked malicious document.writeln');
                    return;
                }
                return originalWriteln.apply(this, arguments);
            };
            hideFunction(document.write);
            hideFunction(document.writeln);
        }

        console.log('[The Fooler] Click Shield Pro Active.');
    };

    const applyPopupGuardian = (isTrusted) => {
        const originalOpen = window.open;
        const popupLog = new Set();
        
        window.open = function(url, target, features) {
            const hostname = window.location.hostname;
            const urlStr = String(url || '');
            
            // Comprehensive ad domain patterns
            const suspiciousPatterns = [
                /stake\.ac/i, /4rainnow/i, /casino/i, /doubleclick\.net/i,
                /googlesyndication\.com/i, /googleadservices\.com/i, /adservice/i,
                /adnxs\.com/i, /rubiconproject\.com/i, /pubmatic\.com/i,
                /outbrain\.com/i, /taboola\.com/i, /revcontent\.com/i,
                /popads\.net/i, /popcash\.net/i, /propellerads\.com/i,
                /adsterra\.com/i, /exoclick\.com/i, /juicyads\.com/i,
                /trafficjunky\.com/i, /trafficstars\.com/i, /clickadu\.com/i,
                /hilltopads\.com/i, /adcash\.com/i, /bidvertiser\.com/i
            ];

            // Block known ad domains
            if (!isTrusted && suspiciousPatterns.some(pattern => pattern.test(urlStr))) {
                console.log('[The Fooler] Popup Guardian blocked ad-tab:', urlStr);
                return null;
            }

            // For shortlink sites, block cross-domain popups during verification
            const isShortlinkSite = hostname.includes('cuttlinks') || hostname.includes('cuty.io') || 
                                   hostname.includes('linkvertise') || hostname.includes('adfoc') ||
                                   hostname.includes('2short.club');
            
            if (!isTrusted && isShortlinkSite) {
                try {
                    const targetHost = new URL(urlStr, window.location.origin).hostname;
                    const allowedDomains = ['google.com', 'hcaptcha.com', 'recaptcha.net', 'gstatic.com', 'cloudflare.com'];
                    
                    if (targetHost !== hostname && !allowedDomains.some(d => targetHost.includes(d))) {
                        // Check if this is a rapid-fire popup (spam detection)
                        const popupKey = `${targetHost}-${Date.now()}`;
                        if (popupLog.has(targetHost)) {
                            console.log('[The Fooler] Popup Guardian blocked spam popup:', urlStr);
                            return null;
                        }
                        popupLog.add(targetHost);
                        setTimeout(() => popupLog.delete(targetHost), 2000);
                        
                        console.log('[The Fooler] Popup Guardian blocked cross-domain popup:', urlStr);
                        return null;
                    }
                } catch(e) {}
            }

            // Block blank popups (often used for ad injection)
            if (!urlStr || urlStr === 'about:blank' || urlStr === '') {
                if (target === '_blank' && !isTrusted) {
                    console.log('[The Fooler] Popup Guardian blocked blank popup');
                    return null;
                }
            }

            return originalOpen.apply(this, arguments);
        };
        hideFunction(window.open);

        // Block onbeforeunload traps (sites that prevent you from leaving)
        window.addEventListener('beforeunload', (e) => {
            if (!isTrusted) {
                // Remove the "Leave site?" dialog if possible, or at least prevent custom messages
                delete e['returnValue'];
            }
        }, true);

        /**
         * NAVIGATION GUARD
         * Intercepts location changes to block suspicious redirects.
         */
        const applyNavigationGuard = () => {
            if (isTrusted) return;
            const originalAssign = window.location.assign;
            const originalReplace = window.location.replace;

            const isSuspicious = (url) => {
                const urlStr = String(url);
                const patterns = [/doubleclick/i, /googlesyndication/i, /casin/i, /stake\./i, /4rain/i, /adservice/i, /doubleclick\.net/i, /popads\.net/i, /popcash\.net/i, /propellerads\.com/i];
                return patterns.some(p => p.test(urlStr));
            };

            Object.defineProperties(window.location, {
                assign: {
                    value: function(url) {
                        if (isSuspicious(url)) {
                            console.warn('[The Fooler] Navigation Guard blocked assign to:', url);
                            return;
                        }
                        return originalAssign.apply(this, arguments);
                    }, configurable: true
                },
                replace: {
                    value: function(url) {
                        if (isSuspicious(url)) {
                            console.warn('[The Fooler] Navigation Guard blocked replace to:', url);
                            return;
                        }
                        return originalReplace.apply(this, arguments);
                    }, configurable: true
                }
            });

            // Intercept direct location.href sets if possible
            try {
                const proto = Object.getPrototypeOf(window.location);
                const originalHrefDescriptor = Object.getOwnPropertyDescriptor(proto, 'href');
                if (originalHrefDescriptor && originalHrefDescriptor.set) {
                    Object.defineProperty(proto, 'href', {
                        set: function(url) {
                            if (isSuspicious(url)) {
                                console.warn('[The Fooler] Navigation Guard blocked href set to:', url);
                                return;
                            }
                            originalHrefDescriptor.set.call(this, url);
                        },
                        configurable: true
                    });
                }
            } catch(e) {}
        };
        applyNavigationGuard();

        console.log('[The Fooler] Popup Guardian Active.');
    };

    const applyDefensiveMocks = (isTrusted) => {
        if (isTrusted) return;

        // 1. Advanced Canvas Fingerprint Protection
        const originalGetImageData = CanvasRenderingContext2D.prototype.getImageData;
        const originalToDataURL = HTMLCanvasElement.prototype.toDataURL;
        const originalToBlob = HTMLCanvasElement.prototype.toBlob;
        
        CanvasRenderingContext2D.prototype.getImageData = function(x, y, w, h) {
            const imgData = originalGetImageData.apply(this, arguments);
            // Consistent but unique noise per session (not random each call)
            const sessionSeed = (Date.now() / 86400000) | 0; // Changes daily
            for (let i = 0; i < imgData.data.length; i += 4) {
                const noise = ((Math.sin(i + sessionSeed) * 10000) % 3) | 0;
                imgData.data[i] = Math.min(255, Math.max(0, imgData.data[i] + noise));
            }
            return imgData;
        };
        hideFunction(CanvasRenderingContext2D.prototype.getImageData);

        HTMLCanvasElement.prototype.toDataURL = function() {
            const context = this.getContext('2d');
            if (context) {
                const imgData = context.getImageData(0, 0, this.width, this.height);
                const sessionSeed = (Date.now() / 86400000) | 0;
                for (let i = 0; i < imgData.data.length; i += 4) {
                    const noise = ((Math.sin(i + sessionSeed) * 10000) % 3) | 0;
                    imgData.data[i] = Math.min(255, Math.max(0, imgData.data[i] + noise));
                }
                context.putImageData(imgData, 0, 0);
            }
            return originalToDataURL.apply(this, arguments);
        };
        hideFunction(HTMLCanvasElement.prototype.toDataURL);

        // 2. WebGL Fingerprint Protection (both WebGL1 and WebGL2)
        const webglParams = {
            37445: 'Google Inc. (NVIDIA)',
            37446: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Laptop GPU Direct3D11)',
            35724: 'WebGL 1.0 (OpenGL ES 2.0 Chromium)',
            7936: 'WebKit',
            7937: 'WebKit WebGL',
            7938: 'WebGL 1.0',
            7939: '1.0'
        };

        [WebGLRenderingContext, WebGL2RenderingContext].forEach(ctx => {
            if (!ctx) return;
            const originalGetParameter = ctx.prototype.getParameter;
            ctx.prototype.getParameter = function(param) {
                if (webglParams[param]) return webglParams[param];
                return originalGetParameter.apply(this, arguments);
            };
            hideFunction(ctx.prototype.getParameter);

            const originalGetExtension = ctx.prototype.getExtension;
            ctx.prototype.getExtension = function(name) {
                // Block fingerprinting extensions
                if (name === 'WEBGL_debug_renderer_info') return null;
                return originalGetExtension.apply(this, arguments);
            };
            hideFunction(ctx.prototype.getExtension);
        });

        // 3. AudioContext Fingerprint Protection
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                const originalCreateAnalyser = AudioContext.prototype.createAnalyser;
                AudioContext.prototype.createAnalyser = function() {
                    const analyser = originalCreateAnalyser.apply(this, arguments);
                    const originalGetFloatFrequencyData = analyser.getFloatFrequencyData;
                    analyser.getFloatFrequencyData = function(array) {
                        originalGetFloatFrequencyData.apply(this, arguments);
                        // Add minimal noise to audio fingerprint
                        for (let i = 0; i < array.length; i++) {
                            array[i] += (Math.random() - 0.5) * 0.0001;
                        }
                    };
                    return analyser;
                };
                hideFunction(AudioContext.prototype.createAnalyser);
            }
        } catch(e) {}

        // 4. Font Fingerprint Protection
        const originalOffsetWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth');
        const originalOffsetHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight');
        
        if (originalOffsetWidth && originalOffsetHeight) {
            Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
                get: function() {
                    const val = originalOffsetWidth.get.call(this);
                    // Add tiny variation to font measurements
                    if (this.style && this.style.fontFamily) {
                        return val + ((Math.random() > 0.5 ? 1 : -1) * (Math.random() < 0.1 ? 0.01 : 0));
                    }
                    return val;
                },
                configurable: true
            });
        }

        // 5. Battery API Protection (fingerprinting vector)
        if (navigator.getBattery) {
            navigator.getBattery = async function() {
                return {
                    charging: true,
                    chargingTime: 0,
                    dischargingTime: Infinity,
                    level: 1.0,
                    addEventListener: () => {},
                    removeEventListener: () => {}
                };
            };
            hideFunction(navigator.getBattery);
        }

        // 6. WebRTC IP Leak Protection
        if (window.RTCPeerConnection || window.webkitRTCPeerConnection || window.mozRTCPeerConnection) {
            const OriginalRTC = window.RTCPeerConnection || window.webkitRTCPeerConnection || window.mozRTCPeerConnection;
            const ProxiedRTC = new Proxy(OriginalRTC, {
                construct(target, args) {
                    const config = args[0] || {};
                    // Force relay-only mode to prevent IP leaks
                    config.iceTransportPolicy = 'relay';
                    return new target(config);
                }
            });
            window.RTCPeerConnection = ProxiedRTC;
            if (window.webkitRTCPeerConnection) window.webkitRTCPeerConnection = ProxiedRTC;
            if (window.mozRTCPeerConnection) window.mozRTCPeerConnection = ProxiedRTC;
        }

        console.log('[The Fooler] Advanced Fingerprint Protection Active.');
    };

    /**
     * ADVANCED TIME WARP ENGINE v2.0
     * Warps not just timers but also Date and performance.now() to bypass progress bars
     * and sneaky time-delaying techniques.
     */
    const applyTimeWarping = (isTrusted) => {
        if (isTrusted) return;

        const hostname = window.location.hostname;
        const protectedSites = ['ssc.gov.in', 'speedtest', 'fast.com', 'google.com', 'bank', 'login', 'pay', 'edu', 'recaptcha', 'hcaptcha', 'turnstile', 'cloudflare', 'microsoft', 'apple', 'amazon', 'netflix'];
        if (protectedSites.some(d => hostname.includes(d))) return;

        let warpFactor = 3;
        let isWarpingDetected = false;

        // Heuristic: Check for common shortlink/countdown patterns in the DOM
        const checkHeuristics = () => {
            if (isWarpingDetected) return;
            const text = document.body ? document.body.innerText.toLowerCase() : '';
            const hasCountdown = /wait|seconds|remaining|timer|countdown|loading|please|skip/i.test(text);
            const hasProgressBar = !!(document.querySelector('progress, [class*="progress"], [id*="progress"], [style*="width: 0"], [style*="width: 1"], [role="progressbar"]'));
            
            if (hasCountdown || hasProgressBar || hostname.includes('cuty.io') || hostname.includes('cuttlinks')) {
                isWarpingDetected = true;
                console.log('[The Fooler] Time-Warp Active (Heuristic Detected).');
            }
        };

        setInterval(checkHeuristics, 2000);
        checkHeuristics();

        // 1. Warp Timers
        const originalST = window.setTimeout;
        const originalSI = window.setInterval;

        window.setTimeout = function(fn, d) {
            const warpD = (isWarpingDetected && typeof d === 'number' && d > 10) ? Math.floor(d / warpFactor) : d;
            return originalST.call(window, fn, warpD);
        };
        window.setInterval = function(fn, d) {
            const warpD = (isWarpingDetected && typeof d === 'number' && d > 10) ? Math.floor(d / warpFactor) : d;
            return originalSI.call(window, fn, warpD);
        };
        hideFunction(window.setTimeout);
        hideFunction(window.setInterval);

        // 2. Warp Date.now() & new Date()
        const startTime = Date.now();
        const originalNow = Date.now;
        Date.now = function() {
            if (!isWarpingDetected) return originalNow.apply(Date);
            const realElapsed = originalNow.apply(Date) - startTime;
            return startTime + (realElapsed * warpFactor);
        };
        hideFunction(Date.now);

        window.Date = new Proxy(window.Date, {
            apply(target, thisArg, args) {
                if (isWarpingDetected) return new target(Date.now()).toString();
                return Reflect.apply(target, thisArg, args);
            },
            construct(target, args) {
                if (args.length === 0 && isWarpingDetected) {
                    return new target(Date.now());
                }
                return Reflect.construct(target, args);
            }
        });

        // 3. Warp performance.now()
        const perfStart = performance.now();
        const originalPerfNow = performance.now;
        performance.now = function() {
            if (!isWarpingDetected) return originalPerfNow.apply(performance);
            const realElapsed = originalPerfNow.apply(performance) - perfStart;
            return perfStart + (realElapsed * warpFactor);
        };
        hideFunction(performance.now);
    };

    window.addEventListener('TheFoolerConfig', (e) => {
        const config = e.detail;
        applyEliteStealth(config);
        applyPopupGuardian(config.isTrusted);
        if (config.isTrusted) {
            console.log('[The Fooler] Site Trusted: Minimal Protection Active.');
        } else {
            applyGhostDOM(false);
            applyClickShieldPro(false);
            applyAntiAdblockNeutering();
            applyDefensiveMocks(false);
            applyTimeWarping(false);
        }
    });

    console.log('[The Fooler] Elite Core v3.0.0 Ready.');
    window.dispatchEvent(new CustomEvent('TheFoolerCoreReady'));
})();