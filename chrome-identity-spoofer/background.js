/**
 * THE FOOLER - BACKGROUND SERVICE WORKER v1.7
 * Total Sync: Syncs HUD settings with the core engine.
 */

const PROFILES = {
    chrome_win: {
        ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
        ch_ua: '"Google Chrome";v="134", "Chromium";v="134", "Not?A_Brand";v="24"',
        platform: 'Windows',
        isChrome: true
    },
    safari_mac: {
        ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
        ch_ua: '', 
        platform: 'macOS',
        isChrome: false
    },
    firefox_linux: {
        ua: 'Mozilla/5.0 (X11; Linux x86_64; rv:123.0) Gecko/20100101 Firefox/123.0',
        ch_ua: '',
        platform: 'Linux',
        isChrome: false
    }
};

const STATS_DEFAULT = {
    adsBlocked: 0, trackersBlocked: 0, bandwidthSavedMB: 0, timeSavedMinutes: 0
};

chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.local.get(['settings', 'stats', 'status'], (result) => {
        if (!result.settings) {
            const defaultSettings = {
                activeProfile: 'chrome_win',
                protectionEnabled: true,
                ghostMode: true,
                socialStealth: true,
                lazyMode: true
            };
            chrome.storage.local.set({ settings: defaultSettings });
            updateEngine(defaultSettings);
        } else {
            updateEngine(result.settings);
        }
        if (!result.stats) chrome.storage.local.set({ stats: STATS_DEFAULT });
        if (!result.status) chrome.storage.local.set({ status: 'ACTIVE' });
    });
});

// Listen for error messages
chrome.runtime.onMessage.addListener((msg, sender) => {
    if (msg.action === 'error') {
        chrome.storage.local.set({ status: 'FAILED' });
    }
});

// ANALYTICS ENGINE
chrome.declarativeNetRequest.onRuleMatchedDebug?.addListener((info) => {
    chrome.storage.local.get(['stats'], (res) => {
        const stats = res.stats || STATS_DEFAULT;
        if (info.rule.ruleId >= 100) { stats.adsBlocked++; stats.bandwidthSavedMB += 0.25; stats.timeSavedMinutes += 0.05; }
        else { stats.trackersBlocked++; stats.bandwidthSavedMB += 0.01; }
        chrome.storage.local.set({ stats });
    });
});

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
}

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
