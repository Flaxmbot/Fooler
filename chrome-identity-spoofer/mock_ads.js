/**
 * THE FOOLER - MOCK AD SCRIPT
 * This script is a "ghost" of standard ad libraries. 
 * It satisfies detection while serving no ads.
 */

(function() {
    'use strict';

    // Mock Google Ads
    window.adsbygoogle = window.adsbygoogle || [];
    if (!window.adsbygoogle.push) {
        window.adsbygoogle.push = function() { return 0; };
    }
    window.adsbygoogle.loaded = true;

    // Mock other common trackers/ad objects
    window._googWcmGet = function() {};
    window.google_tag_params = {};
    window.google_ad_client = "ca-pub-1234567890123456";
    
    // Satisfy Analytics-based detection
    window.ga = window.ga || function() {};
    window.gtag = window.gtag || function() {};

    console.log('[The Fooler] Mock script loaded successfully (Ghost Mode).');
})();
