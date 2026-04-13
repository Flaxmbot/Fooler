/**
 * THE FOOLER v1.5.6 - QUANTUM STEALTH
 * Optimized for 100/100 Adblock Score & Persistent Caretaker.
 */

(function () {
    'use strict';

    let settings = {
        socialStealth: true,
        lazyMode: true,
        protectionEnabled: true,
        ghostMode: true
    };
    const erasedSelectors = new Set();

    // 1. COSMETIC SHIELD: Hide common ad containers (Layer 20)
    const applyCosmeticShield = () => {
        const adSelectors = [
            '[class*="ad-box"]', '[id*="sponsored"]', '[class*="banner"]',
            '[id*="AdContainer"]', '.adsbygoogle', 'ins.adsbygoogle',
            'a[href*="/banners/"]', 'img[src*="/banners/"]',
            'img[src*="pr_advertising_ads_banner"]', 'img[alt*="advertising"]',
            '.ym-native-ad', '#advmaker_banner', '[aria-label="Sponsored"]'
        ];

        const style = document.createElement('style');
        style.id = 'fooler-cosmetic-shield';
        style.innerHTML = `
            ${adSelectors.join(', ')} { display: none !important; visibility: hidden !important; opacity: 0 !important; pointer-events: none !important; }
        `;
        (document.head || document.documentElement).appendChild(style);

        // REAL-TIME OBSERVER: Protect against dynamic ad injection
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1) {
                        if (node.matches('ins.adsbygoogle, [class*="banner"], a[href*="/banners/"]')) {
                            node.remove();
                        }
                    }
                });
            });
        });

        observer.observe(document.body || document.documentElement, { childList: true, subtree: true });
    };

    // 2. INITIALIZE & LOAD (Safe Default Merge)
    chrome.storage.local.get(['settings', 'erased'], (result) => {
        // Deep merge stored settings with defaults to prevent 'undefined' features
        if (result.settings) {
            settings = { ...settings, ...result.settings };
        }

        if (result.erased) result.erased.forEach(s => erasedSelectors.add(s));

        console.log(`[The Fooler] Quantum Heartbeat: Active Layers -> [Shield: ${settings.protectionEnabled}, Stealth: ${settings.socialStealth}, Bypass: ${settings.lazyMode}]`);

        applyCosmeticShield();
        // Reapply on DOM ready for dynamic content
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', applyCosmeticShield);
        }
        applyCaretakerLayers();
        applyErased();
    });

    const applyCaretakerLayers = () => {
        if (settings.socialStealth) applySocialStealth();
        if (settings.lazyMode) setupDirectBypass();
        document.addEventListener('click', handleEraser, true);
        document.addEventListener('keydown', handleShortcuts);
    };

    // 3. SOCIAL STEALTH (Structural Targets)
    const applySocialStealth = () => {
        const domain = window.location.hostname;
        let selectors = '';

        // WhatsApp: Targeted using test-ids and structural containers
        if (domain.includes('whatsapp.com')) {
            selectors = '[data-testid="msg-container"], [data-testid="cell-frame-container"], ._amim, [aria-label*="Chat list"]';
        }

        // Instagram: Targeted using ARIA labels and directionality
        if (domain.includes('instagram.com')) {
            selectors = `
                [role="main"] section div[dir="auto"], 
                [aria-label="Direct message"], 
                a[href*="/liked_by/"], 
                section div > span > a[role="link"], 
                header span > a[role="link"],
                div[aria-label="Timeline"] [role="button"],
                [aria-label="Messages"] [role="link"]
            `;
        }

        // LinkedIn
        if (domain.includes('linkedin.com')) {
            selectors = '.msg-s-event-listitem, .msg-overlay-list-bubble, .feed-shared-update-v2';
        }

        if (selectors) {
            const style = document.createElement('style');
            style.innerHTML = `
                ${selectors} { filter: blur(20px) grayscale(1) !important; transition: filter 0.5s ease-out !important; }
                ${selectors}:hover { filter: none !important; }
            `;
            (document.head || document.documentElement).appendChild(style);
        }
    };

    // 4. DIRECT BYPASS
    const setupDirectBypass = () => {
        const handleLinks = () => {
            document.querySelectorAll('a[href*="?url="], a[href*="&link="], a[href*="redirect="]').forEach(a => {
                try {
                    const params = new URL(a.href).searchParams;
                    const target = params.get('url') || params.get('link') || params.get('redirect');
                    if (target && target.startsWith('http')) {
                        a.style.border = '2px dashed #38bdf8';
                        a.href = target;
                    }
                } catch (e) { }
            });
        };
        handleLinks();
        setInterval(handleLinks, 3000);
    };

    const handleEraser = (e) => {
        if (e.altKey) {
            e.preventDefault(); e.stopPropagation();
            const el = e.target;
            const selector = generateSelector(el);
            el.style.display = 'none';
            erasedSelectors.add(selector);
            chrome.storage.local.set({ erased: Array.from(erasedSelectors) });
        }
    };

    const applyErased = () => {
        erasedSelectors.forEach(s => {
            try { document.querySelectorAll(s).forEach(el => el.style.display = 'none'); } catch (e) { }
        });
    };

    const generateSelector = (el) => {
        if (el.id) return `#${el.id}`;
        if (el.className && typeof el.className === 'string') return `.${el.className.split(' ').join('.')}`;
        return el.tagName.toLowerCase();
    };

    const handleShortcuts = (e) => {
        if (e.ctrlKey && e.shiftKey && e.code === 'KeyC') {
            const body = document.querySelector('article, main') || document.body;
            const markdown = `# ${document.title}\n\n${body.innerText.substring(0, 5000)}`;
            navigator.clipboard.writeText(markdown).then(() => alert('[The Fooler] Content copied to clipboard!'));
        }
    }
})();
