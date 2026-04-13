/**
 * THE FOOLER v3.0.0 - CSP-SAFE DYNAMIC CORE
 * Robust Script Injection & Feature Hot-Reloading.
 * Enhanced Direct Bypass & Advanced Protection.
 */

(function () {
    'use strict';

    let settings = {
        socialStealth: true,
        lazyMode: true,
        protectionEnabled: true,
        ghostMode: true,
        focusGuardian: true,
        copyUnlock: true,
        activeProfile: 'chrome_win'
    };
    const erasedSelectors = new Set();
    let distractionTime = 0;

    // 1. INITIALIZE & CSP-SAFE INJECTION
    function init() {
        // Injection ASAP (Bypass Manifest world restrictions)
        injectEliteCore();

        chrome.storage.local.get(['settings', 'erased', 'whitelistedCookieDomains'], (result) => {
            if (result.settings) settings = { ...settings, ...result.settings };
            if (result.erased) result.erased.forEach(s => erasedSelectors.add(s));
            const whitelist = result.whitelistedCookieDomains || [];
            const isTrusted = whitelist.includes(window.location.hostname);

            // Sync Identity Once Core is Ready (event-driven instead of setTimeout)
            const onCoreReady = () => {
                syncWithInject(isTrusted);
                applyAllFeatures();
                window.removeEventListener('TheFoolerCoreReady', onCoreReady);
            };
            window.addEventListener('TheFoolerCoreReady', onCoreReady);
            // Fallback in case the event was already fired
            setTimeout(() => {
                window.removeEventListener('TheFoolerCoreReady', onCoreReady);
                syncWithInject(isTrusted);
                applyAllFeatures();
            }, 500);

            console.log(`[The Fooler] Core v3.0.0 Initialized.`);
        });
    }

    function injectEliteCore() {
        try {
            const script = document.createElement('script');
            script.src = chrome.runtime.getURL('inject.js');
            script.dataset.id = 'fooler-core';
            script.onload = () => {
                // Remove script tag after execution to reduce detectability
                script.remove();
            };
            (document.head || document.documentElement).appendChild(script);
            console.log('[The Fooler] Elite Core Injected via Source.');
        } catch (e) {
            console.error('[The Fooler] Core Injection Failed:', e);
        }
    }

    // 2. HOT-RELOAD (Real-time updates without refresh)
    chrome.storage.onChanged.addListener((changes) => {
        if (changes.settings) {
            const old = { ...settings };
            settings = { ...settings, ...changes.settings.newValue };
            
            if (old.activeProfile !== settings.activeProfile || old.protectionEnabled !== settings.protectionEnabled) {
                console.info('[The Fooler] Hot-Reload: Syncing Identity...');
                chrome.storage.local.get(['whitelistedCookieDomains'], (res) => {
                    const list = res.whitelistedCookieDomains || [];
                    syncWithInject(list.includes(window.location.hostname));
                });
            }

            if (old.socialStealth !== settings.socialStealth) {
                const style = document.getElementById('social-stealth-styles');
                if (style) style.remove();
                if (settings.socialStealth) applySocialStealth();
            }

            chrome.storage.local.get(['whitelistedCookieDomains'], (res) => {
                const list = res.whitelistedCookieDomains || [];
                const isTrusted = list.includes(window.location.hostname);
                if (isTrusted) {
                    const shield = document.getElementById('fooler-cosmetic-shield');
                    if (shield) shield.remove();
                } else if (settings.protectionEnabled) {
                    applyCosmeticShield();
                }
            });

            if (old.focusGuardian !== settings.focusGuardian) {
                const overlay = document.getElementById('fooler-focus-overlay');
                const hud = document.getElementById('focus-timer-hud');
                if (!settings.focusGuardian) {
                    if (overlay) overlay.remove();
                    if (hud) hud.remove();
                } else if (!overlay) {
                    applyFocusGuardian();
                }
            }
        }
    });

    function syncWithInject(isTrusted) {
        // Request profile data from background, then dispatch to inject.js
        chrome.runtime.sendMessage({ action: 'getProfile', profileKey: settings.activeProfile }, (profileData) => {
            window.dispatchEvent(new CustomEvent('TheFoolerConfig', {
                detail: {
                    profile: settings.activeProfile,
                    profileData: profileData,
                    protection: settings.protectionEnabled,
                    isTrusted: isTrusted
                }
            }));
        });
    }

    // 3. FEATURE ENGINE
    function applyAllFeatures() {
        chrome.storage.local.get(['whitelistedCookieDomains'], (res) => {
            const list = res.whitelistedCookieDomains || [];
            const isTrusted = list.includes(window.location.hostname);
            if (!isTrusted) applyCosmeticShield();
            applyErased();
            if (settings.socialStealth) applySocialStealth();
            if (settings.lazyMode) { setupDirectBypass(); applyVideoPredator(); applyShadowLinkNeutralizer(); }
            if (settings.focusGuardian) applyFocusGuardian();
            if (settings.copyUnlock) applyCopyUnlock();
            document.addEventListener('click', handleEraser, true);
            document.addEventListener('keydown', handleShortcuts);
        });
    }

    function applyCosmeticShield() {
        if (document.getElementById('fooler-cosmetic-shield')) return;
        const style = document.createElement('style');
        style.id = 'fooler-cosmetic-shield';
        style.innerHTML = `
            /* Ghost Shield: Deceive visibility checks while hiding from user */
            [class*="ad-box"], [id*="sponsored"], [class*="banner"], .adsbygoogle, 
            iframe[src*="googleads"], div[id^="ad-"], div[class^="ad-"],
            [id*="netpub"], [class*="netpub"], [id*="clever-core"], [class*="clever-core"] { 
                opacity: 0.0001 !important;
                pointer-events: none !important;
                height: 1px !important;
                overflow: hidden !important;
                visibility: visible !important;
                display: block !important;
            }
        `;
        (document.head || document.documentElement).appendChild(style);
    }

    function applySocialStealth() {
        if (document.getElementById('social-stealth-styles')) return;
        const d = window.location.hostname;
        let s = [];
        if (d.includes('whatsapp')) s.push('[data-testid="msg-container"]');
        if (d.includes('instagram')) s.push('div[dir="auto"]', 'span[dir="auto"]', 'textarea[aria-label*="comment"]');

        if (s.length > 0) {
            const style = document.createElement('style');
            style.id = 'social-stealth-styles';
            style.innerHTML = `
                ${s.join(', ')} { filter: blur(4px) grayscale(0.5) !important; transition: filter 0.3s; }
                ${s.map(sel => sel + ':hover').join(', ')} { filter: none !important; }
            `;
            (document.head || document.documentElement).appendChild(style);
        }
    }

    function applyFocusGuardian() {
        chrome.storage.local.get(['distractionList'], (res) => {
            const list = res.distractionList || [];
            if (list.some(site => window.location.hostname.includes(site)) && settings.focusGuardian) {
                const overlay = document.createElement('div');
                overlay.id = 'fooler-focus-overlay';
                overlay.style = "position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.85);backdrop-filter:blur(12px);z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:15px;color:white;font-family:sans-serif;visibility:hidden;opacity:0;transition:opacity 0.5s;";
                overlay.innerHTML = `
                    <h1>&#128721; Focus Guardian</h1>
                    <p style="font-size:14px;color:#94a3b8;">Time limit reached for this site.</p>
                    <div style="display:flex;gap:10px;">
                        <button id="btn-dismiss" style="padding:15px 30px;background:#334155;color:white;border:none;border-radius:8px;cursor:pointer;">Dismiss (5 min)</button>
                        <button id="btn-work" style="padding:15px 30px;background:#ef4444;color:white;border:none;border-radius:8px;cursor:pointer;">Close Tab</button>
                    </div>`;
                document.body.appendChild(overlay);
                const limit = (settings.focusLimit || 15) * 60;
                let timerInterval = setInterval(() => {
                    if (distractionTime++ >= limit) { overlay.style.visibility = 'visible'; overlay.style.opacity = '1'; }
                }, 1000);
                document.getElementById('btn-work').onclick = () => chrome.runtime.sendMessage({ action: 'closeTab' });
                document.getElementById('btn-dismiss').onclick = () => {
                    overlay.style.visibility = 'hidden';
                    overlay.style.opacity = '0';
                    // Reset timer for 5-minute grace period
                    distractionTime = Math.max(0, distractionTime - 300);
                };
            }
        });
    }

    function applyCopyUnlock() {
        // Override only handlers that call preventDefault on copy/selection events
        // instead of blanket-blocking all propagation
        ['contextmenu', 'copy', 'selectstart', 'select'].forEach(ev => {
            document.addEventListener(ev, (e) => {
                if (e.defaultPrevented) {
                    e.stopPropagation();
                    // Re-enable the default browser behavior
                    Object.defineProperty(e, 'defaultPrevented', { get: () => false });
                }
            }, true);
        });
        // Remove common copy-protect styles
        const style = document.createElement('style');
        style.id = 'fooler-copy-unlock';
        style.textContent = `
            * { -webkit-user-select: text !important; user-select: text !important; }
            body { -webkit-user-select: text !important; }
        `;
        (document.head || document.documentElement).appendChild(style);
    }

    function applyVideoPredator() {
        // Remove pre-roll/mid-roll ad overlays on video players
        const adSelectors = [
            '.video-ad-overlay', '.ad-container', '.ytp-ad-module',
            '[class*="preroll"]', '[class*="ad-slot"]', '[id*="ad-player"]'
        ];
        const removeAds = () => {
            adSelectors.forEach(sel => {
                document.querySelectorAll(sel).forEach(el => {
                    el.style.display = 'none';
                });
            });
            // Skip ad if video element has a currentTime setter opportunity
            document.querySelectorAll('video').forEach(video => {
                if (video.duration && video.currentTime < video.duration && video.paused === false) {
                    const adBadge = video.closest('[class*="ad"]') || video.parentElement?.querySelector('[class*="ad"]');
                    if (adBadge) video.currentTime = video.duration;
                }
            });
        };
        removeAds();
        const observer = new MutationObserver(removeAds);
        observer.observe(document.body, { childList: true, subtree: true });
    }

    function setupDirectBypass() {
        // Auto-detect and reveal hidden "continue" or "skip" buttons on redirect/shortlink sites
        const hostname = window.location.hostname;
        const isShortlinkSite = hostname.includes('cuty.io') || hostname.includes('cuttlinks.com') || 
                               hostname.includes('linkvertise') || hostname.includes('adfoc') || 
                               hostname.includes('shrinkme') || hostname.includes('ouo.io') ||
                               hostname.includes('bc.vc') || hostname.includes('adfly') ||
                               hostname.includes('2short.club');

        if (!isShortlinkSite) return;

        const shadowQuerySelectorAll = (query, root = document) => {
            const results = Array.from(root.querySelectorAll(query));
            const shadowRoots = Array.from(root.querySelectorAll('*')).map(el => el.shadowRoot).filter(Boolean);
            shadowRoots.forEach(sr => results.push(...shadowQuerySelectorAll(query, sr)));
            return results;
        };

        const revealHidden = () => {
            // Reveal continue buttons (including inside Shadow DOM)
            shadowQuerySelectorAll('button, a, input[type="submit"], div[role="button"]').forEach(el => {
                const text = (el.textContent || el.value || '').toLowerCase();
                const isContinueBtn = text.includes('continue') || text.includes('next') || 
                                     text.includes('proceed') || text.includes('skip') || 
                                     text.includes('download') || text.includes('get link') ||
                                     text.includes('verify') || text.includes('i am not a robot') ||
                                     text.includes('generate link');
                
                if (isContinueBtn) {
                    el.style.cssText += 'display:block!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;';
                    el.removeAttribute('disabled');
                    el.classList.remove('disabled');
                    // Ensure it has dimensions if obfuscated
                    if (el.offsetWidth === 0) el.style.minWidth = '120px';
                    if (el.offsetHeight === 0) el.style.minHeight = '40px';
                }
            });

            // Remove countdown/overlay blockers
            shadowQuerySelectorAll('[id*="countdown"], [class*="countdown"], [id*="timer"], [class*="wait"], [id*="loading"], [class*="loading"]').forEach(el => {
                const style = window.getComputedStyle(el);
                if (el.offsetHeight < 200 && el.offsetWidth < 400) {
                    el.style.display = 'none';
                }
            });

            // Remove overlay blockers
            shadowQuerySelectorAll('[id*="overlay"], [class*="overlay"], [id*="blocker"], [class*="blocker"]').forEach(el => {
                const style = window.getComputedStyle(el);
                if (style.position === 'fixed' || style.position === 'absolute') {
                    const z = parseInt(style.zIndex);
                    if (z > 100) {
                        el.style.display = 'none';
                    }
                }
            });

            // Auto-solve simple captchas (checkbox type)
            shadowQuerySelectorAll('input[type="checkbox"][id*="captcha"], input[type="checkbox"][class*="captcha"]').forEach(checkbox => {
                if (!checkbox.checked) {
                    checkbox.click();
                }
            });
        };

        const stopBackHijack = () => {
            // Prevent sites from pushing fake history states to block the back button
            const originalPushState = history.pushState;
            const originalReplaceState = history.replaceState;
            
            history.pushState = function(state, title, url) {
                if (url && (url.includes('redirect') || url.includes('onclick'))) return;
                return originalPushState.apply(this, arguments);
            };
            history.replaceState = function(state, title, url) {
                if (url && (url.includes('redirect') || url.includes('onclick'))) return;
                return originalReplaceState.apply(this, arguments);
            };
            
            window.addEventListener('popstate', (e) => {
                // If the site tries to hijack popstate, we can intercept here if needed
            }, true);
        };

        stopBackHijack();

        // Run more frequently for better responsiveness
        setInterval(revealHidden, 800);
        revealHidden();

        // Mutation observer for dynamic content
        const observer = new MutationObserver(revealHidden);
        observer.observe(document.body, { childList: true, subtree: true });

        console.log('[The Fooler] Direct Bypass Active for:', hostname);
    }

    function applyShadowLinkNeutralizer() {
        /**
         * SHADOW LINK NEUTRALIZER
         * Detects and disables large transparent overlays used for click-jacking redirects.
         */
        const scanOverlays = () => {
            const overlays = document.querySelectorAll('div, a, section, iframe');
            overlays.forEach(el => {
                const style = window.getComputedStyle(el);
                const isTransparent = style.backgroundColor === 'rgba(0, 0, 0, 0)' || parseFloat(style.opacity) < 0.1;
                const isFullScreen = parseFloat(style.width) >= window.innerWidth * 0.8 && parseFloat(style.height) >= window.innerHeight * 0.8;
                const isFixed = style.position === 'fixed' || style.position === 'absolute';
                const hasNegativeZ = parseInt(style.zIndex) < 0;
                
                if (isFixed && isFullScreen && (isTransparent || hasNegativeZ)) {
                    // Check if it has a click listener or is a link
                    if (el.tagName === 'A' || el.onclick || (el.getAttribute('id') && el.getAttribute('id').includes('link'))) {
                        el.style.pointerEvents = 'none';
                        el.style.display = 'none';
                        console.log('[The Fooler] Shadow Link Neutralized:', el);
                    }
                }
            });
        };

        setInterval(scanOverlays, 1500);
        scanOverlays();
    }

    function handleEraser(e) {
        if (e.altKey) {
            e.preventDefault();
            e.stopImmediatePropagation();
            const target = e.target.closest('[class], [id]') || e.target;
            const selector = target.id ? `#${target.id}` : target.className ? `.${target.className.split(' ').join('.')}` : target.tagName.toLowerCase();
            target.style.display = 'none';
            erasedSelectors.add(selector);
            chrome.storage.local.set({ erased: Array.from(erasedSelectors) });
        }
    }

    function applyErased() {
        erasedSelectors.forEach(selector => {
            try {
                document.querySelectorAll(selector).forEach(el => {
                    el.style.display = 'none';
                });
            } catch (e) { /* invalid selector, skip */ }
        });
        // Re-apply on DOM changes
        const observer = new MutationObserver(() => {
            erasedSelectors.forEach(selector => {
                try {
                    document.querySelectorAll(selector).forEach(el => {
                        el.style.display = 'none';
                    });
                } catch (e) {}
            });
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

    function handleShortcuts(e) {
        // Ctrl+Shift+C: Force copy selected text even on copy-protected pages
        if (e.ctrlKey && e.shiftKey && e.key === 'C') {
            e.preventDefault();
            e.stopImmediatePropagation();
            const selection = window.getSelection();
            if (selection && selection.toString()) {
                navigator.clipboard.writeText(selection.toString()).catch(() => {});
            }
        }
        // Ctrl+Shift+V: Force paste into focused input (bypass paste blocking)
        if (e.ctrlKey && e.shiftKey && e.key === 'V') {
            e.preventDefault();
            e.stopImmediatePropagation();
            const active = document.activeElement;
            if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable)) {
                navigator.clipboard.readText().then(text => {
                    if (active.isContentEditable) {
                        document.execCommand('insertText', false, text);
                    } else {
                        const start = active.selectionStart;
                        const end = active.selectionEnd;
                        active.value = active.value.substring(0, start) + text + active.value.substring(end);
                    }
                }).catch(() => {});
            }
        }
    }

    init();
})();
