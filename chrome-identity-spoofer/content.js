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
            '.ym-native-ad', '#advmaker_banner', '[aria-label="Sponsored"]',
            'iframe[src*="doubleclick"]', 'iframe[src*="googleads"]',
            '.trc_rbox_container', '.outbrain-column', '.Criteo-Ad',
            '.ad-slot', '.ad-placement', '.ad-unit',
            'object[type*="flash"]', 'embed[type*="flash"]', 'object[data*=".swf"]', 'embed[src*=".swf"]', '[class*="flash"]',
            '.mf-mf-logo', '.mouseflow-player', '[id*="lucky-orange"]', '#lo-chat-container',
            '.hj-fixed-container', '[class*="hotjar"]', '.fs-shim', '[id*="webtrekk"]',
            '.yahoo-ad-container', '[class*="y-ad"]', '[id*="y-ad"]', '.metrika-informer'
        ];

        const style = document.createElement('style');
        style.id = 'fooler-cosmetic-shield';
        style.innerHTML = `
            ${adSelectors.join(', ')} { display: none !important; visibility: hidden !important; opacity: 0 !important; pointer-events: none !important; height: 0 !important; width: 0 !important; }
        `;
        (document.head || document.documentElement).appendChild(style);

        // REAL-TIME OBSERVER: Protect against dynamic ad injection
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1) {
                        const selector = 'ins.adsbygoogle, [class*="banner"], a[href*="/banners/"], object[type*="flash"], embed[type*="flash"], object[data*=".swf"], embed[src*=".swf"]';
                        if (node.matches(selector)) {
                            node.remove();
                        }
                    }
                });
            });
        });

        observer.observe(document.body || document.documentElement, { childList: true, subtree: true });
    };

// 2. INITIALIZE & LOAD (Safe Default Merge)
    chrome.storage.local.get(['settings', 'erased', 'stats'], (result) => {
        if (result.settings) {
            settings = { ...settings, ...result.settings };
        }

        if (result.erased) result.erased.forEach(s => erasedSelectors.add(s));

        // Propagate Identity Config to MAIN world (Layer 1)
        const activeProfile = settings.activeProfile || 'chrome_win';
        window.dispatchEvent(new CustomEvent('TheFoolerConfig', { 
            detail: { profile: activeProfile, cpu: 8, memory: 8 } 
        }));

        console.log(`[The Fooler] v2.0 Core Active.`);

        applyCosmeticShield();
        applyCaretakerLayers();
        applyErased();
        
        if (settings.lazyMode) applyVideoPredator();
        if (settings.copyUnlock) applyCopyUnlock();
    });

    const applyCaretakerLayers = () => {
        if (settings.socialStealth) applySocialStealth();
        if (settings.lazyMode) setupDirectBypass();
        if (settings.focusGuardian) applyFocusGuardian();
        
        document.addEventListener('click', handleEraser, true);
        document.addEventListener('keydown', handleShortcuts);
    };

    // 3. PRODUCTIVITY: Focus Guardian (Blur Layer)
    const applyFocusGuardian = () => {
        const distractingSites = ['facebook.com', 'twitter.com', 'x.com', 'instagram.com', 'youtube.com', 'reddit.com', 'netflix.com'];
        const domain = window.location.hostname;
        
        if (distractingSites.some(site => domain.includes(site))) {
            chrome.storage.local.get(['sessionTime'], (res) => {
                const timeUsed = res.sessionTime?.[domain] || 0;
                const limit = settings.focusLimit || 15; // default 15 mins

                if (timeUsed >= limit) {
                    const style = document.createElement('style');
                    style.innerHTML = `
                        html { filter: blur(15px) grayscale(1) !important; pointer-events: none !important; }
                        body::after { 
                            content: "FOCUS GUARDIAN ACTIVE: Time Limit Exceeded"; 
                            position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
                            font: bold 24px sans-serif; color: white; background: rgba(0,0,0,0.8);
                            padding: 20px; border-radius: 12px; z-index: 99999999; pointer-events: auto;
                        }
                    `;
                    document.documentElement.appendChild(style);
                }
            });
        }
    };

    // 4. ACADEMIC: Copy-Lock Breaker
    const applyCopyUnlock = () => {
        const unlock = (e) => {
            e.stopImmediatePropagation();
            return true;
        };
        document.addEventListener('contextmenu', unlock, true);
        document.addEventListener('copy', unlock, true);
        document.addEventListener('selectstart', unlock, true);
        
        const style = document.createElement('style');
        style.innerHTML = `
            * { -webkit-user-select: text !important; -moz-user-select: text !important; -ms-user-select: text !important; user-select: text !important; }
        `;
        document.documentElement.appendChild(style);
    };

    // 5. VIDEO PREDATOR: Destroy ad-blocker popups and video overlays
    const applyVideoPredator = () => {
        const predator = new MutationObserver(() => {
            // Predator targets: Ad-block detections, floating bars, hidden skip buttons
            const targets = document.querySelectorAll('[class*="AdBlock"], [id*="adblock"], .vjs-ads-label, .ytp-ad-overlay-container, [id*="timer"], [class*="countdown"]');
            targets.forEach(t => {
                // If it's a skip button hidden by a timer, force it visible!
                if (t.tagName === 'BUTTON' || t.tagName === 'A') {
                    t.style.display = 'block !important';
                    t.style.visibility = 'visible !important';
                    t.disabled = false;
                } else {
                    t.remove();
                }
            });

            // Force Progress Bars
            document.querySelectorAll('[class*="progress-bar"], [role="progressbar"], progress').forEach(p => {
                p.style.width = '100% !important';
                p.value = 100;
                p.setAttribute('aria-valuenow', '100');
            });
        });
        predator.observe(document.documentElement, { childList: true, subtree: true });
    };

    // 6. ARCHIVE.ORG BUTTON
    chrome.runtime.onMessage.addListener((msg) => {
        if (msg.action === 'showArchiveButton') {
            const btn = document.createElement('div');
            btn.innerHTML = `
                <div style="position: fixed; bottom: 20px; right: 20px; z-index: 999999; 
                            background: #0ea5e9; color: white; padding: 12px 20px; 
                            border-radius: 8px; cursor: pointer; font-weight: bold;
                            box-shadow: 0 4px 12px rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.2);">
                    👻 View Cached version on Archive.org
                </div>
            `;
            btn.onclick = () => window.open(`https://web.archive.org/web/*/${msg.url}`, '_blank');
            document.body.appendChild(btn);
        }
    });

    // 7. SOCIAL STEALTH (Structural Targets)
    const applySocialStealth = () => {
        const domain = window.location.hostname;
        let selectors = '';

        if (domain.includes('whatsapp.com')) {
            selectors = '[data-testid="msg-container"], [data-testid="cell-frame-container"], ._amim, [aria-label*="Chat list"]';
        }
        if (domain.includes('instagram.com')) {
            selectors = '[role="main"] section div[dir="auto"], [aria-label="Direct message"], a[href*="/liked_by/"], section div > span > a[role="link"]';
        }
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
    };
})();
