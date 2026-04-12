/**
 * THE FOOLER v1.5.0 - MAIN WORLD INJECT
 */

(function() {
    'use strict';

    // 1. CLOUDFLARE SILENT PASSTHROUGH
    const isCloudflareChallenge = () => {
        return (
            window.location.hostname.includes('cloudflare.com') || 
            window.location.href.includes('cdn-cgi/challenge-platform') ||
            document.title.includes('Cloudflare') ||
            window.name.includes('cf-')
        );
    };

    if (isCloudflareChallenge()) return;

    // 2. IDENTITY TRANSFORM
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

    // 3. INTERACTION ENABLERS
    const protectEvents = ['contextmenu', 'copy', 'cut', 'paste', 'selectstart'];
    const originalPreventDefault = Event.prototype.preventDefault;
    Event.prototype.preventDefault = function() {
        if (protectEvents.includes(this.type)) return;
        return originalPreventDefault.apply(this, arguments);
    };

    // 4. GHOST MOCKS
    window.adsbygoogle = window.adsbygoogle || [];
    window.adsbygoogle.push = function() { return 0; };
    window.adsbygoogle.loaded = true;

    console.log('[The Fooler] Core Layer Active (v1.5.0).');
})();
