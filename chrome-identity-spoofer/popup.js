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
    chrome.storage.local.get(['settings', 'stats'], (result) => {
        const settings = result.settings || {};
        const stats = result.stats || { adsBlocked: 0, trackersBlocked: 0, bandwidthSavedMB: 0, timeSavedMinutes: 0 };

        document.getElementById('spoofToggle').checked = settings.protectionEnabled !== false;
        document.getElementById('ghostToggle').checked = settings.ghostMode !== false;
        document.getElementById('stealthToggle').checked = settings.socialStealth !== false;
        document.getElementById('lazyToggle').checked = settings.lazyMode !== false;
        document.getElementById('profileSelect').value = settings.activeProfile || 'chrome_win';

        // Stats
        document.getElementById('statAds').textContent = stats.adsBlocked + stats.trackersBlocked;
        document.getElementById('statBandwidth').textContent = Math.floor(stats.bandwidthSavedMB) + 'MB';
        document.getElementById('statTime').textContent = Math.floor(stats.timeSavedMinutes) + 'm';
    });

    // Save Settings
    const saveSettings = () => {
        const settings = {
            protectionEnabled: document.getElementById('spoofToggle').checked,
            ghostMode: document.getElementById('ghostToggle').checked,
            socialStealth: document.getElementById('stealthToggle').checked,
            lazyMode: document.getElementById('lazyToggle').checked,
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
            const stats = changes.stats.newValue;
            document.getElementById('statAds').textContent = stats.adsBlocked + stats.trackersBlocked;
            document.getElementById('statBandwidth').textContent = Math.floor(stats.bandwidthSavedMB) + 'MB';
            document.getElementById('statTime').textContent = Math.floor(stats.timeSavedMinutes) + 'm';
        }
    });
});
