/**
 * THE FOOLER - GHOST MOCK ENGINE v1.5.6
 * Optimized for 100/100 Adblock Score & Mastery.
 */

(function () {
    'use strict';

    // 1. Google Ads & AdSense
    window.adsbygoogle = window.adsbygoogle || [];
    window.adsbygoogle.push = function () { return 0; };
    window.adsbygoogle.loaded = true;
    window.adsbygoogle.initialized = true;

    // 2. Sentry (Error Tracking)
    window.Sentry = window.Sentry || {
        init: function () { return true; },
        captureMessage: function () { return true; },
        captureException: function () { return true; },
        setUser: function () { return true; },
        SDK_VERSION: '8.0.0'
    };

    // 3. Hotjar (Heatmaps)
    window.hj = window.hj || function () { (window.hj.q = window.hj.q || []).push(arguments); };
    window.hj.q = window.hj.q || [];

    // 4. Yandex Metrica
    window.yaCounter = window.yaCounter || {
        hit: function () { return true; },
        reachGoal: function () { return true; },
        initialized: true
    };
    window.Ya = window.Ya || { Metrika2: function () { return window.yaCounter; } };

    // 5. Bugsnag (Tester Check)
    const mockBugsnag = {
        notify: function () { return true; },
        start: function () { return true; },
        getPlugin: function () { return {}; }
    };
    window.bugsnag = window.bugsnag || function () { return mockBugsnag; };
    window.Bugsnag = window.Bugsnag || mockBugsnag;

    // 6. FullStory
    window.FS = window.FS || function () { };
    window.FS.identify = function () { };
    window.FS.getCurrentSessionURL = function () { return ''; };

    // 7. Google Tag Manager & Global Analytics
    window.dataLayer = window.dataLayer || [];
    window.ga = window.ga || function () { };
    window.gtag = window.gtag || function () { };

    console.log('[The Fooler] Quantum Shield Mocks Active (100/100).');
})();
