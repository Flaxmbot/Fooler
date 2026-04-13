document.addEventListener('DOMContentLoaded', () => {
    const tabs = document.querySelectorAll('.tab-btn');
    const contents = document.querySelectorAll('.tab-content');
    
    // Tab Switching
    tabs.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.tab;
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(target).classList.add('active');
        });
    });

    // Load Settings
    chrome.storage.local.get(['settings', 'stats', 'whitelistedCookieDomains'], (result) => {
        const settings = result.settings || {};
        const stats = result.stats || { adsBlocked: 0, trackersBlocked: 0, bandwidthSavedMB: 0, timeSavedMinutes: 0 };
        const whitelist = result.whitelistedCookieDomains || [];

        document.getElementById('spoofToggle').checked = settings.protectionEnabled !== false;
        document.getElementById('ghostToggle').checked = settings.ghostMode !== false;
        document.getElementById('stealthToggle').checked = settings.socialStealth !== false;
        document.getElementById('lazyToggle').checked = settings.lazyMode !== false;
        document.getElementById('copyToggle').checked = settings.copyUnlock !== false;
        document.getElementById('focusToggle').checked = settings.focusGuardian === true;
        document.getElementById('profileSelect').value = settings.activeProfile || 'chrome_win';

        // Get current tab domain and set trust toggle
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0] && tabs[0].url) {
                try {
                    const url = new URL(tabs[0].url);
                    const domain = url.hostname;
                    document.getElementById('trustToggle').checked = whitelist.includes(domain);
                    
                    document.getElementById('trustToggle').addEventListener('change', (e) => {
                        const action = e.target.checked ? 'trustSite' : 'untrustSite';
                        chrome.runtime.sendMessage({ action, domain });
                    });
                } catch (e) {
                    document.getElementById('trustToggle').disabled = true;
                }
            }
        });

        // Stats Display Fix
        const updateStatsUI = (s) => {
            document.getElementById('statAds').textContent = (s.adsBlocked || 0) + (s.trackersBlocked || 0);
            document.getElementById('statBandwidth').textContent = Math.floor(s.bandwidthSavedMB || 0) + 'MB';
            document.getElementById('statTime').textContent = Math.floor(s.timeSavedMinutes || 0) + 'm';
        };
        updateStatsUI(stats);
    });

    // Save Settings
    const saveSettings = () => {
        const settings = {
            protectionEnabled: document.getElementById('spoofToggle').checked,
            ghostMode: document.getElementById('ghostToggle').checked,
            socialStealth: document.getElementById('stealthToggle').checked,
            lazyMode: document.getElementById('lazyToggle').checked,
            copyUnlock: document.getElementById('copyToggle').checked,
            focusGuardian: document.getElementById('focusToggle').checked,
            activeProfile: document.getElementById('profileSelect').value
        };
        chrome.storage.local.set({ settings });
    };

    document.querySelectorAll('input, select').forEach(el => {
        el.addEventListener('change', saveSettings);
    });

    // Real-time stat sync
    chrome.storage.onChanged.addListener((changes) => {
        if (changes.stats) {
            const s = changes.stats.newValue;
            document.getElementById('statAds').textContent = (s.adsBlocked || 0) + (s.trackersBlocked || 0);
            document.getElementById('statBandwidth').textContent = Math.floor(s.bandwidthSavedMB || 0) + 'MB';
            document.getElementById('statTime').textContent = Math.floor(s.timeSavedMinutes || 0) + 'm';
        }
    });
});
