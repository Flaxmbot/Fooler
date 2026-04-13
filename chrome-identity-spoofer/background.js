/**
 * THE FOOLER - BACKGROUND SERVICE WORKER v3.0.0
 * Universal Ghost Engine, Advanced Anti-Detection, and Zero-Leak Identity.
 */

const PROFILES = {
    chrome_win: {
        ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
        ch_ua: '"Google Chrome";v="134", "Chromium";v="134", "Not?A_Brand";v="24"',
        platform: 'Win32', platform_ver: '15.0.0', bitness: '64', isChrome: true,
        vendor: 'Google Inc.', oscpu: 'Windows NT 10.0; Win64; x64', tz: 'America/New_York',
        screen: { w: 1920, h: 1080, aw: 1920, ah: 1032 }, pixelRatio: 1,
        cpu: 8, memory: 8, gpu: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Laptop GPU (0x000028A1) Direct3D11 vs_5_0 ps_5_0, D3D11)'
    },
    android_pixel: {
        ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 7 Build/UQ1A.240205.002) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Mobile Safari/537.36',
        ch_ua: '"Google Chrome";v="134", "Chromium";v="134", "Android";v="14"',
        platform: 'Linux armv8l', platform_ver: '14.0.0', bitness: '64', isChrome: true,
        vendor: 'Google Inc.', oscpu: 'Linux armv8l', tz: 'America/Los_Angeles',
        screen: { w: 393, h: 851, aw: 393, ah: 851 }, pixelRatio: 3,
        cpu: 8, memory: 8, gpu: 'Adreno (TM) 740'
    },
    ios_iphone: {
        ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4.1 Mobile/15E148 Safari/604.1',
        ch_ua: '',
        platform: 'iPhone', platform_ver: '17.4.1', bitness: '64', isChrome: false,
        vendor: 'Apple Inc.', oscpu: 'iOS 17.4.1', tz: 'America/New_York',
        screen: { w: 393, h: 852, aw: 393, ah: 852 }, pixelRatio: 3,
        cpu: 6, memory: 6, gpu: 'Apple GPU'
    },
    macos_chrome: {
        ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4_1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
        ch_ua: '"Google Chrome";v="134", "Chromium";v="134", "macOS";v="14.4.1"',
        platform: 'MacIntel', platform_ver: '14.4.1', bitness: '64', isChrome: true,
        vendor: 'Google Inc.', oscpu: 'Intel Mac OS X 14_4_1', tz: 'America/Los_Angeles',
        screen: { w: 2560, h: 1600, aw: 2560, ah: 1533 }, pixelRatio: 2,
        cpu: 10, memory: 16, gpu: 'Apple M3'
    },
    linux_firefox: {
        ua: 'Mozilla/5.0 (X11; Linux x86_64; rv:134.0) Gecko/20100101 Firefox/134.0',
        ch_ua: '',
        platform: 'Linux x86_64', platform_ver: '', bitness: '64', isChrome: false,
        vendor: '', oscpu: 'Linux x86_64', tz: 'Europe/London',
        screen: { w: 1920, h: 1080, aw: 1920, ah: 1080 }, pixelRatio: 1,
        cpu: 8, memory: 8, gpu: 'Mesa Intel(R) HD Graphics 620'
    }
};

const COOKIE_DOMAINS = ["cookielaw.org", "trustarc.com", "onetrust.com", "cookiebot.com", "quantcast.mgr.consensu.org", "dynamicyield.com", "impact.com"];
const STATS_DEFAULT = { adsBlocked: 0, trackersBlocked: 0, bandwidthSavedMB: 0, timeSavedMinutes: 0 };
const DEFAULT_DISTRACTIONS = ['facebook.com', 'instagram.com', 'x.com', 'twitter.com', 'reddit.com', 'youtube.com', 'netflix.com', 'linkedin.com', 'whatsapp.com', 'tiktok.com'];

// DYNAMIC ICON ENGINE
const FOOLER_MASK_PATH = "M64 16C37.5 16 16 37.5 16 64s21.5 48 48 48 48-21.5 48-48-21.5-48-48-48zm0 80c-17.7 0-32-14.3-32-32s14.3-32 32-32 32 14.3 32 32-14.3 32-32 32zm20-44c2.2 0 4-1.8 4-4s-1.8-4-4-4-4 1.8-4 4 1.8 4 4 4zm-40 0c2.2 0 4-1.8 4-4s-1.8-4-4-4-4 1.8-4 4 1.8 4 4 4zm20 16c-8.8 0-16-7.2-16-16h32c0 8.8-7.2 16-16 16z";
function renderDynamicIcon(isActive) {
    if (typeof OffscreenCanvas === 'undefined') return;
    const canvas = new OffscreenCanvas(128, 128);
    const ctx = canvas.getContext('2d');
    const color = isActive ? '#00f3ff' : '#4b5563';
    ctx.fillStyle = 'rgba(15, 17, 23, 0.9)';
    ctx.beginPath();
    ctx.arc(64, 64, 60, 0, Math.PI * 2);
    ctx.fill();
    if (isActive) { ctx.shadowBlur = 15; ctx.shadowColor = color; }
    const p = new Path2D(FOOLER_MASK_PATH);
    ctx.fillStyle = color;
    ctx.fill(p);
    const imageData = ctx.getImageData(0, 0, 128, 128);
    chrome.action.setIcon({ imageData: { "128": imageData } }).catch(() => {});
}

// STATS TRACKING — count matched rules via declarativeNetRequest feedback
let statsCache = { ...STATS_DEFAULT };
let lastStatsUpdate = Date.now();

function trackStats() {
    chrome.declarativeNetRequest.getMatchedRules({ minTimeStamp: lastStatsUpdate }, (details) => {
        if (chrome.runtime.lastError) {
            console.warn('[The Fooler] Stats tracking error:', chrome.runtime.lastError);
            return;
        }
        
        const rules = details?.rulesMatchedInfo || [];
        if (rules.length > 0) {
            statsCache.adsBlocked += rules.length;
            statsCache.trackersBlocked += rules.length;
            statsCache.bandwidthSavedMB += rules.length * 0.05; // ~50KB per blocked resource
            statsCache.timeSavedMinutes += rules.length * 0.01; // ~0.6s per blocked ad
            
            chrome.storage.local.set({ stats: statsCache });
            lastStatsUpdate = Date.now();
        }
    });
}

// Initialize stats cache
chrome.storage.local.get(['stats'], (res) => {
    if (res.stats) {
        statsCache = { ...res.stats };
    }
});

// Poll stats every 5 seconds for better responsiveness
setInterval(trackStats, 5000);

chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.local.get(['settings', 'stats', 'distractionList'], (res) => {
        if (!res.settings) chrome.storage.local.set({ settings: { protectionEnabled: true, ghostMode: true, socialStealth: true, lazyMode: true, copyUnlock: true, focusGuardian: true, focusLimit: 15, activeProfile: 'chrome_win' } });
        if (!res.stats) chrome.storage.local.set({ stats: STATS_DEFAULT });
        if (!res.distractionList) chrome.storage.local.set({ distractionList: DEFAULT_DISTRACTIONS });
        renderDynamicIcon(res.settings ? res.settings.protectionEnabled : true);
    });
});

// TOTAL SYNC ENGINE
async function updateEngine(settings) {
    const profileKey = settings.activeProfile || 'chrome_win';
    const profile = PROFILES[profileKey];
    const requestHeaders = [];
    const rnrRules = [];

    if (settings.protectionEnabled !== false && profile) {
        // Always set User-Agent
        requestHeaders.push({ header: 'User-Agent', operation: 'set', value: profile.ua });
        
        if (profile.isChrome) {
            // Chrome-specific headers
            requestHeaders.push({ header: 'Sec-CH-UA', operation: 'set', value: profile.ch_ua });
            requestHeaders.push({ header: 'Sec-CH-UA-Mobile', operation: 'set', value: profile.platform.includes('armv8l') || profile.platform === 'iPhone' ? '?1' : '?0' });
            
            const chPlatformMap = { 'Win32': 'Windows', 'MacIntel': 'macOS', 'Linux armv8l': 'Android', 'Linux x86_64': 'Linux', 'iPhone': 'iOS' };
            const chPlatform = chPlatformMap[profile.platform] || profile.platform;
            requestHeaders.push({ header: 'Sec-CH-UA-Platform', operation: 'set', value: `"${chPlatform}"` });
            
            if (profile.platform_ver) {
                requestHeaders.push({ header: 'Sec-CH-UA-Platform-Version', operation: 'set', value: `"${profile.platform_ver}"` });
            }
            if (profile.bitness) {
                requestHeaders.push({ header: 'Sec-CH-UA-Bitness', operation: 'set', value: `"${profile.bitness}"` });
            }
            requestHeaders.push({ header: 'Sec-CH-UA-Arch', operation: 'set', value: '"x86"' });
        } else {
            // Firefox/Safari - remove all Chrome-specific headers
            [
                'Sec-CH-UA', 'Sec-CH-UA-Arch', 'Sec-CH-UA-Bitness', 'Sec-CH-UA-Mobile',
                'Sec-CH-UA-Platform', 'Sec-CH-UA-Full-Version', 'Sec-CH-UA-Full-Version-List',
                'Sec-CH-UA-Model', 'Sec-CH-UA-Platform-Version'
            ].forEach(h => requestHeaders.push({ header: h, operation: 'remove' }));
        }

        rnrRules.push({
            id: 1, priority: 1, action: { type: 'modifyHeaders', requestHeaders },
            condition: { 
                urlFilter: '*', 
                resourceTypes: ['main_frame', 'sub_frame', 'script', 'xmlhttprequest', 'stylesheet', 'image', 'font', 'object', 'ping', 'csp_report', 'media', 'websocket', 'webtransport', 'webbundle', 'other']
            }
        });

        // Ghost redirection for ad scripts — redirect to mock_ads.js instead of blocking
        // to bypass adblock detection. Only for script types that need mocking (not blocked by rules_ads.json).
        const ghostScripts = [
            { filter: '*googlesyndication.com/pagead/js/*', id: 2 },
            { filter: '*googlesyndication.com/pagead/show_ads.js*', id: 3 },
            { filter: '*doubleclick.net/pagead/show_ads.js*', id: 4 },
            { filter: '*google-analytics.com/analytics.js*', id: 5 },
            { filter: '*googletagmanager.com/gtm.js*', id: 6 },
            { filter: '*kueezrtb.com*', id: 7 }
        ];
        ghostScripts.forEach(({ filter, id }) => {
            rnrRules.push({
                id, priority: 10,
                action: { type: 'redirect', redirect: { extensionPath: '/mock_ads.js' } },
                condition: { urlFilter: filter, resourceTypes: ['script', 'xmlhttprequest'] }
            });
        });
    }

    const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
    await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: existingRules.map(r => r.id).filter(id => id < 990),
        addRules: rnrRules
    });
    console.log(`[The Fooler] Ghost Engine v3.0.0 Active.`);
}

async function updateCookieTrust(domains) {
    const rules = domains.map((domain, index) => ({ id: 990 + index, priority: 20, action: { type: 'allow' }, condition: { urlFilter: '*', initiatorDomains: [domain], requestDomains: COOKIE_DOMAINS } }));
    const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
    await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: existingRules.filter(r => r.id >= 990).map(r => r.id), addRules: rules });
}

chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.settings) {
        const sett = changes.settings.newValue;
        updateEngine(sett);
        renderDynamicIcon(sett.protectionEnabled !== false);
        chrome.tabs.query({}, (tabs) => tabs.forEach(tab => chrome.tabs.sendMessage(tab.id, { action: 'updateSettings', settings: sett }).catch(() => {})));
    }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === 'getProfile') {
        const profileKey = msg.profileKey || 'chrome_win';
        sendResponse(PROFILES[profileKey] || PROFILES.chrome_win);
        return false;
    }
    if (msg.action === 'trustSite' || msg.action === 'untrustSite') {
        chrome.storage.local.get(['whitelistedCookieDomains'], (res) => {
            let list = res.whitelistedCookieDomains || [];
            if (msg.action === 'trustSite') {
                if (!list.includes(msg.domain)) list.push(msg.domain);
            } else {
                list = list.filter(d => d !== msg.domain);
            }
            chrome.storage.local.set({ whitelistedCookieDomains: list }, () => {
                updateCookieTrust(list);
                chrome.storage.local.get(['settings'], (res) => {
                    updateEngine(res.settings || {});
                });
                sendResponse({ success: true });
            });
        });
        return true;
    }
    if (msg.action === 'closeTab' && sender.tab) chrome.tabs.remove(sender.tab.id);
});