/**
 * THE FOOLER v1.5.0 - ULTIMATE CARETAKER
 */

(function() {
    'use strict';

    let settings = {};
    const erasedSelectors = new Set();

    // 1. INITIALIZE & LOAD
    chrome.storage.local.get(['settings', 'erased'], (result) => {
        settings = result.settings || { socialStealth: true, lazyMode: true };
        if (result.erased) result.erased.forEach(s => erasedSelectors.add(s));

        applyCaretakerLayers();
        applyErased();
    });

    const applyCaretakerLayers = () => {
        if (settings.socialStealth) applySocialStealth();
        if (settings.lazyMode) setupDirectBypass();
        document.addEventListener('click', handleEraser, true);
        document.addEventListener('keydown', handleShortcuts);
    };

    // 2. SOCIAL STEALTH
    const applySocialStealth = () => {
        const domain = window.location.hostname;
        let selectors = '';
        if (domain.includes('whatsapp.com')) selectors = '.message-in, .message-out, ._amim, [aria-label*="Chat list"]';
        if (domain.includes('linkedin.com')) selectors = '.msg-s-event-listitem, .msg-overlay-list-bubble, .feed-shared-update-v2';
        if (domain.includes('facebook.com')) selectors = '[role="main"] [role="article"], [aria-label="Messages"]';

        if (selectors) {
            const style = document.createElement('style');
            style.innerHTML = `
                ${selectors} { filter: blur(12px) grayscale(1) !important; transition: filter 0.3s ease !important; }
                ${selectors}:hover { filter: none !important; }
            `;
            document.head.appendChild(style);
        }
    };

    // 3. DIRECT BYPASS
    const setupDirectBypass = () => {
        const links = document.querySelectorAll('a[href*="?url="], a[href*="&link="], a[href*="redirect="]');
        links.forEach(a => {
            try {
                const urlObj = new URL(a.href);
                const target = urlObj.searchParams.get('url') || urlObj.searchParams.get('link') || urlObj.searchParams.get('redirect');
                if (target && target.startsWith('http')) {
                    a.style.border = '2px dashed #38bdf8';
                    a.href = target;
                }
            } catch (e) {}
        });
    };

    // 4. THE ERASER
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
            try { document.querySelectorAll(s).forEach(el => el.style.display = 'none'); } catch (e) {}
        });
    };

    const generateSelector = (el) => {
        if (el.id) return `#${el.id}`;
        if (el.className) return `.${el.className.split(' ').join('.')}`;
        return el.tagName.toLowerCase();
    };

    // 5. SHORTCUTS
    const handleShortcuts = (e) => {
        if (e.ctrlKey && e.shiftKey && e.code === 'KeyC') copyAsMarkdown();
    }

    const copyAsMarkdown = () => {
        const body = document.querySelector('article, main') || document.body;
        const markdown = `# ${document.title}\n\n${body.innerText.substring(0, 5000)}\n\n---\nSource: ${window.location.href}`;
        navigator.clipboard.writeText(markdown).then(() => alert('[The Fooler] Content copied as Markdown!'));
    };
})();
