/**
 * THE FOOLER - BACKGROUND SERVICE WORKER v1.7
 * Total Sync: Syncs HUD settings with the core engine.
 */

const PROFILES = {
    chrome_win: {
        ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
        ch_ua: '"Google Chrome";v="134", "Chromium";v="134", "Not?A_Brand";v="24"',
        platform: 'Windows', platform_ver: '10.0.0', bitness: '64', isChrome: true
    },
    android_pixel: {
        ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 7 Build/UQ1A.240205.002) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Mobile Safari/537.36',
        ch_ua: '"Google Chrome";v="134", "Chromium";v="134", "Android";v="14"',
        platform: 'Android', platform_ver: '14.0.0', bitness: '32', isChrome: true
    },
    ios_iphone: {
        ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4.1 Mobile/15E148 Safari/604.1',
        ch_ua: '', 
        platform: 'iOS', platform_ver: '17.4.1', bitness: '64', isChrome: false
    },
    linux_firefox: {
        ua: 'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:124.0) Gecko/20100101 Firefox/124.0',
        ch_ua: '',
        platform: 'Linux', platform_ver: '6.5.0', bitness: '64', isChrome: false
    },
    macos_chrome: {
        ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4_1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
        ch_ua: '"Google Chrome";v="134", "Chromium";v="134", "macOS";v="14.4.1"',
        platform: 'macOS', platform_ver: '14.4.1', bitness: '64', isChrome: true
    }
};

const COOKIE_DOMAINS = [
    "cookielaw.org", "trustarc.com", "onetrust.com", "cookiebot.com", 
    "quantcast.mgr.consensu.org", "dynamicyield.com", "impact.com"
];

const STATS_DEFAULT = {
    adsBlocked: 0, trackersBlocked: 0, bandwidthSavedMB: 0, timeSavedMinutes: 0
};

// ... existing onInstalled logic ...

// ANALYTICS ENGINE (MV3 feedback-based)
chrome.declarativeNetRequest.onRuleMatched.addListener((info) => {
    chrome.storage.local.get(['stats'], (res) => {
        const stats = res.stats || STATS_DEFAULT;
        // Rules 100+ are Ads, below 100 are trackers/identity
        if (info.rule.ruleId >= 100) { 
            stats.adsBlocked++; 
            stats.bandwidthSavedMB += 0.25; 
            stats.timeSavedMinutes += 0.05; 
        } else if (info.rule.ruleId > 1) { 
            stats.trackersBlocked++; 
            stats.bandwidthSavedMB += 0.01; 
        }
        chrome.storage.local.set({ stats });
    });
});

// ARCHIVE.ORG DETECTION (404/Paywall)
chrome.webRequest.onCompleted.addListener((details) => {
    if (details.type === 'main_frame' && (details.statusCode === 404 || details.statusCode === 403)) {
        chrome.tabs.sendMessage(details.tabId, { action: 'showArchiveButton', url: details.url });
    }
}, { urls: ["<all_urls>"] });

// TOTAL SYNC ENGINE
async function updateEngine(settings) {
    const profileKey = settings.activeProfile || 'chrome_win';
    const profile = PROFILES[profileKey];
    
    const requestHeaders = [];

    // Layer 1: Identity Headers (Only if protectionEnabled is true)
    if (settings.protectionEnabled !== false) {
        requestHeaders.push({ header: 'User-Agent', operation: 'set', value: profile.ua });
        if (profile.isChrome) {
            requestHeaders.push({ header: 'Sec-CH-UA', operation: 'set', value: profile.ch_ua });
            requestHeaders.push({ header: 'Sec-CH-UA-Platform', operation: 'set', value: `"${profile.platform}"` });
        } else {
            ['Sec-CH-UA', 'Sec-CH-UA-Arch', 'Sec-CH-UA-Bitness', 'Sec-CH-UA-Mobile', 'Sec-CH-UA-Platform'].forEach(h => {
                requestHeaders.push({ header: h, operation: 'remove' });
            });
        }
    }

    // Update Identity Rule (ID 1)
    await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: [1],
        addRules: requestHeaders.length > 0 ? [{
            id: 1, priority: 1,
            action: { type: 'modifyHeaders', requestHeaders },
            condition: { urlFilter: '*', resourceTypes: ['main_frame', 'sub_frame', 'script', 'xmlhttprequest'] }
        }] : []
    });

    // Layer 2: Ad Blocking (Ghost Mode - ID 100+)
    // Note: Since rules_ads.json is static, we use updateEnabledRulesets if we had them or dynamic rules.
    // For now, we assume rule 1 handled identity. If ghostMode is off, we'd need to remove the static rules.
    // BUT Manifest V3 static rules are always on unless removed.
    // We'll use the static rules toggling if available, otherwise we just manage our dynamic rule 1.
    console.log(`[The Fooler] Engine Updated. Profile: ${profileKey}. Protection: ${settings.protectionEnabled}`);
    
    // Sync Cookie Trust Whitelist
    chrome.storage.local.get(['whitelistedCookieDomains'], (res) => {
        updateCookieTrust(res.whitelistedCookieDomains || []);
    });
}

async function updateCookieTrust(domains) {
    const rules = domains.map((domain, index) => ({
        id: 990 + index,
        priority: 20,
        action: { type: 'allow' },
        condition: {
            urlFilter: '*',
            initiatorDomains: [domain],
            requestDomains: COOKIE_DOMAINS
        }
    }));

    // Clear old whitelist and set new one
    const oldRules = await chrome.declarativeNetRequest.getDynamicRules();
    const oldIds = oldRules.filter(r => r.id >= 990).map(r => r.id);

    await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: oldIds,
        addRules: rules
    });
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === 'trustSite') {
        chrome.storage.local.get(['whitelistedCookieDomains'], (res) => {
            const list = res.whitelistedCookieDomains || [];
            if (!list.includes(msg.domain)) list.push(msg.domain);
            chrome.storage.local.set({ whitelistedCookieDomains: list }, () => {
                updateCookieTrust(list);
                sendResponse({ success: true });
            });
        });
        return true;
    }
    if (msg.action === 'untrustSite') {
        chrome.storage.local.get(['whitelistedCookieDomains'], (res) => {
            const list = (res.whitelistedCookieDomains || []).filter(d => d !== msg.domain);
            chrome.storage.local.set({ whitelistedCookieDomains: list }, () => {
                updateCookieTrust(list);
                sendResponse({ success: true });
            });
        });
        return true;
    }
    if (msg.action === 'error') {
        chrome.storage.local.set({ status: 'FAILED' });
    }
});

chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.settings) {
        updateEngine(changes.settings.newValue);
        // Notify all tabs to update content scripts
        chrome.tabs.query({}, (tabs) => {
            tabs.forEach(tab => {
                chrome.tabs.sendMessage(tab.id, { action: 'updateSettings', settings: changes.settings.newValue }).catch(() => {});
            });
        });
    }
});
