document.addEventListener('DOMContentLoaded', () => {
    const tabs = document.querySelectorAll('.tab-btn');
    const contents = document.querySelectorAll('.tab-content');
    
    // Tab Switching with animation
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
    chrome.storage.local.get(['settings', 'stats', 'whitelistedCookieDomains', 'distractionList'], (result) => {
        const settings = result.settings || {};
        const stats = result.stats || { adsBlocked: 0, trackersBlocked: 0, bandwidthSavedMB: 0, timeSavedMinutes: 0 };
        const whitelist = result.whitelistedCookieDomains || [];
        const distractions = result.distractionList || [];

        document.getElementById('spoofToggle').checked = settings.protectionEnabled !== false;
        document.getElementById('ghostToggle').checked = settings.ghostMode !== false;
        document.getElementById('stealthToggle').checked = settings.socialStealth !== false;
        document.getElementById('lazyToggle').checked = settings.lazyMode !== false;
        document.getElementById('copyToggle').checked = settings.copyUnlock !== false;
        document.getElementById('focusToggle').checked = settings.focusGuardian === true;
        document.getElementById('limitSlider').value = settings.focusLimit || 15;
        document.getElementById('limitVal').textContent = settings.focusLimit || 15;
        document.getElementById('profileSelect').value = settings.activeProfile || 'chrome_win';

        renderDistractions(distractions);
        updateStatsUI(stats);

        // Current Domain Logic
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0] && tabs[0].url) {
                try {
                    const domain = new URL(tabs[0].url).hostname;
                    document.getElementById('trustToggle').checked = whitelist.includes(domain);
                    document.getElementById('trustToggle').onchange = (e) => {
                        chrome.runtime.sendMessage({ action: e.target.checked ? 'trustSite' : 'untrustSite', domain });
                    };
                } catch (e) { document.getElementById('trustToggle').disabled = true; }
            }
        });
    });

    // Save Settings with immediate feedback
    const saveSettings = () => {
        const settings = {
            protectionEnabled: document.getElementById('spoofToggle').checked,
            ghostMode: document.getElementById('ghostToggle').checked,
            socialStealth: document.getElementById('stealthToggle').checked,
            lazyMode: document.getElementById('lazyToggle').checked,
            copyUnlock: document.getElementById('copyToggle').checked,
            focusGuardian: document.getElementById('focusToggle').checked,
            focusLimit: parseInt(document.getElementById('limitSlider').value),
            activeProfile: document.getElementById('profileSelect').value
        };
        document.getElementById('limitVal').textContent = settings.focusLimit;
        chrome.storage.local.set({ settings });
    };

    document.querySelectorAll('input, select').forEach(el => {
        el.addEventListener('change', saveSettings);
    });

    // Real-time stats update function
    const updateStatsUI = (s) => {
        document.getElementById('statAds').textContent = (s.adsBlocked || 0) + (s.trackersBlocked || 0);
        document.getElementById('statBandwidth').textContent = Math.floor(s.bandwidthSavedMB || 0) + 'MB';
        document.getElementById('statTime').textContent = Math.floor(s.timeSavedMinutes || 0) + 'm';
    };

    // Distraction List Logic
    function renderDistractions(list) {
        const container = document.getElementById('distractionListUI');
        container.innerHTML = '';
        
        if (list.length === 0) {
            container.innerHTML = '<div style="text-align:center;color:var(--text-muted);padding:20px;font-size:12px;">No distractions added yet</div>';
            return;
        }
        
        list.forEach(domain => {
            const item = document.createElement('div');
            item.className = 'distraction-item';
            item.innerHTML = `<span>${domain}</span><span class="remove-site" data-site="${domain}">✕</span>`;
            container.appendChild(item);
        });

        document.querySelectorAll('.remove-site').forEach(btn => {
            btn.onclick = () => {
                const newList = list.filter(d => d !== btn.dataset.site);
                chrome.storage.local.set({ distractionList: newList }, () => renderDistractions(newList));
            };
        });
    }

    document.getElementById('addDomain').onclick = () => {
        const input = document.getElementById('newDomain');
        const val = input.value.trim().toLowerCase();
        if (val) {
            chrome.storage.local.get(['distractionList'], (res) => {
                const list = res.distractionList || [];
                if (!list.includes(val)) {
                    list.push(val);
                    chrome.storage.local.set({ distractionList: list }, () => {
                        renderDistractions(list);
                        input.value = '';
                    });
                }
            });
        }
    };

    // Stats reset
    document.getElementById('resetStats').onclick = () => {
        if (confirm('Reset all statistics?')) {
            const resetStats = { adsBlocked: 0, trackersBlocked: 0, bandwidthSavedMB: 0, timeSavedMinutes: 0 };
            chrome.storage.local.set({ stats: resetStats }, () => {
                updateStatsUI(resetStats);
            });
        }
    };

    // Real-time stats sync (poll every 2 seconds)
    setInterval(() => {
        chrome.storage.local.get(['stats'], (res) => {
            if (res.stats) {
                updateStatsUI(res.stats);
            }
        });
    }, 2000);

    // Listen for storage changes for instant updates
    chrome.storage.onChanged.addListener((changes) => {
        if (changes.stats) {
            updateStatsUI(changes.stats.newValue);
        }
    });
});
