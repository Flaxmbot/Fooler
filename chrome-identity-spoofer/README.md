# The Fooler v3.0.0 - Elite Stealth Browser Extension

## 🚀 What's New in v3.0.0

### Advanced Anti-Detection Features
- **Enhanced Canvas Fingerprint Protection**: Session-consistent noise injection that prevents tracking while maintaining functionality
- **WebGL Fingerprint Masking**: Complete WebGL1/WebGL2 parameter spoofing with extension blocking
- **AudioContext Protection**: Minimal noise injection to prevent audio fingerprinting
- **Font Fingerprint Defense**: Dynamic offset measurements to prevent font-based tracking
- **Battery API Blocking**: Prevents battery status fingerprinting
- **WebRTC IP Leak Protection**: Forces relay-only mode to prevent real IP exposure

### Cuttlinks.com & Shortlink Bypass
- **Advanced Anti-Adblock Neutering**: Comprehensive detection library mocking (FuckAdBlock, BlockAdBlock, SniffAdBlock, vhit)
- **Bait Element Protection**: Makes ad detection elements appear loaded while keeping them invisible
- **Enhanced Popup Killer**: Mutation observer-based with spam detection
- **Auto-Click Continue**: Automatically reveals and enables hidden continue buttons
- **Storage Manipulation**: Forces clean adblock detection state
- **Countdown Bypass**: Removes timer overlays and blockers

### Comprehensive Ad/Tracker Mocking
- **200+ Services Mocked**: Google Ads, Analytics, Tag Manager, Facebook Pixel, Twitter Pixel, LinkedIn, Criteo, Quantcast, ComScore, Amazon Ads, Prebid.js, and many more
- **Session Recording Blockers**: FullStory, Hotjar, MouseFlow, LuckyOrange neutralized
- **Error Tracking Mocks**: Sentry, Bugsnag, New Relic completely mocked
- **Chat Widget Mocks**: Intercom, Drift, Disqus mocked

### Enhanced Popup Protection
- **Comprehensive Ad Domain Blocking**: 30+ ad network patterns blocked
- **Spam Detection**: Prevents rapid-fire popup attacks
- **Cross-Domain Protection**: Blocks suspicious cross-domain popups on shortlink sites
- **Blank Popup Blocking**: Prevents about:blank ad injection
- **Location Hijacking Prevention**: Blocks location.assign/replace to ad domains

### Click-Jacking Protection
- **Transparent Overlay Detection**: Blocks invisible click-jacking layers
- **Event Listener Interception**: Prevents malicious redirect listeners
- **document.write Blocking**: Stops ad injection via document.write
- **High Z-Index Protection**: Removes suspicious fixed-position overlays

## 🛡️ Core Features

### Identity Spoofing
- **5 Device Profiles**: Chrome Windows, Chrome macOS, Android Pixel, iPhone, Linux Firefox
- **Complete Navigator Masking**: User-Agent, Platform, Vendor, Hardware Concurrency, Device Memory
- **Client Hints Spoofing**: Sec-CH-UA headers properly spoofed for Chrome profiles
- **Timezone & Locale Sync**: Consistent timezone and language settings
- **Screen & MatchMedia Consistency**: Screen dimensions and media queries aligned with profile

### Ghost Mode
- **Ad Script Redirection**: Redirects ad scripts to mock implementations instead of blocking
- **Ghost DOM Engine**: Keeps ads in DOM (satisfies detection) but renders them invisible
- **Cosmetic Shield**: Advanced CSS-based ad hiding with visibility tricks

### Focus Guardian
- **Distraction Blocking**: Blur and time-limit distracting websites
- **Customizable Time Limits**: Set daily limits per site (5-120 minutes)
- **Grace Period**: 5-minute dismiss option for urgent access
- **Default Distraction List**: Facebook, Instagram, Twitter/X, Reddit, YouTube, Netflix, LinkedIn, WhatsApp, TikTok

### Academic Unlock
- **Copy Protection Bypass**: Force copy on copy-protected sites
- **Selection Unlock**: Enable text selection everywhere
- **Keyboard Shortcuts**: Ctrl+Shift+C for force copy, Ctrl+Shift+V for force paste
- **Style Override**: Removes user-select: none restrictions

### Social Stealth
- **Auto-Blur Messages**: Blurs WhatsApp and Instagram messages until hover
- **Privacy Protection**: Prevents shoulder-surfing and accidental exposure

### Lazy Mode
- **Direct Bypass**: Auto-reveals hidden continue buttons on shortlink sites
- **Video Predator**: Removes pre-roll/mid-roll video ad overlays
- **Auto-Skip Ads**: Attempts to skip video ads automatically
- **Countdown Removal**: Hides timer overlays

### Element Eraser
- **Alt+Click to Remove**: Permanently hide any element
- **Persistent Storage**: Erased elements stay hidden across sessions
- **Selector-Based**: Works with IDs, classes, and tag names

## 🔧 Installation

1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the `chrome-identity-spoofer` folder
5. The extension icon should appear in your toolbar

## 📖 Usage

### Basic Setup
1. Click the extension icon to open the popup
2. Choose your identity profile from the dropdown (default: Chrome Windows)
3. Toggle features on/off as needed
4. All settings are saved automatically

### Identity Tab
- **Advanced Spoofing**: Master toggle for all identity spoofing features
- **Ghost Mode**: Enables ad script mocking and ghost DOM
- **Active Identity Profile**: Choose from 5 realistic device profiles
- **Unblock Site**: Trust current domain (disables all protection)

### Analytics Tab
- **Real-Time Stats**: View ads blocked, data saved, and time saved
- **Reset Stats**: Clear all statistics

### Focus Tab
- **Focus Guardian**: Enable distraction blocking
- **Daily Limit**: Set time limit in minutes (5-120)
- **Distraction List**: Add/remove sites to block

### Caretaker Tab
- **Social Stealth**: Auto-blur private messages
- **Lazy Mode**: Enable direct bypass and video ad skipping
- **Academic Unlock**: Force copy/paste on protected sites

## 🎯 Supported Sites

### Shortlink Sites (Enhanced Bypass)
- cuttlinks.com ✅
- cuty.io ✅
- linkvertise.com ✅
- adfoc.us ✅
- shrinkme.io ✅
- ouo.io ✅
- bc.vc ✅
- adfly.com ✅

### General Protection
- Works on all websites
- Automatic ad/tracker blocking
- Universal fingerprint protection

## 🔬 Technical Details

### Architecture
- **Manifest V3**: Modern Chrome extension architecture
- **Service Worker**: Background.js handles header modification and stats
- **Content Script**: Content.js manages DOM manipulation and feature injection
- **Isolated World Injection**: Inject.js runs in page context for deep API access
- **Declarative Net Request**: Rules-based blocking for performance

### Fingerprint Protection Methods
1. **Canvas**: Session-consistent noise (changes daily, not per-call)
2. **WebGL**: Parameter spoofing + extension blocking
3. **Audio**: Minimal frequency data noise
4. **Fonts**: Dynamic offset width/height variation
5. **Battery**: Always reports full charge
6. **WebRTC**: Forces relay-only ICE transport

### Anti-Detection Techniques
1. **Function Hiding**: All overrides use native code toString
2. **Proxy Objects**: Non-configurable property definitions
3. **Bait Protection**: Makes detection elements appear loaded
4. **Storage Manipulation**: Forces clean detection state
5. **Event Interception**: Blocks malicious listeners before registration

## 🚨 Known Limitations

- Cannot bypass server-side detection (IP-based blocking)
- Some captchas may still appear (hCaptcha, reCAPTCHA)
- Timer warping only works on known shortlink sites
- WebRTC protection may break some video calling features
- Canvas noise may cause issues with canvas-based games

## 🔐 Privacy & Security

- **No Data Collection**: Extension does not collect or transmit any data
- **Local Storage Only**: All settings stored locally in browser
- **No External Connections**: No analytics, no telemetry, no tracking
- **Open Source**: All code is visible and auditable

## 🐛 Troubleshooting

### Site Not Working
1. Try adding the site to the trust list (Unblock Site toggle)
2. Disable Ghost Mode temporarily
3. Check browser console for errors (F12)

### Ads Still Showing
1. Ensure Advanced Spoofing is enabled
2. Check that Ghost Mode is active
3. Clear browser cache and reload page
4. Some ads may be server-side rendered (cannot be blocked)

### Fingerprint Still Detected
1. Verify correct profile is selected
2. Check that protection is not disabled for the site
3. Some advanced fingerprinting may still work (e.g., TLS fingerprinting)

### Cuttlinks Not Bypassing
1. Ensure Lazy Mode is enabled
2. Wait for page to fully load
3. Look for continue button (may need manual click)
4. Some verification steps cannot be automated (captchas)

## 📝 Development

### File Structure
```
chrome-identity-spoofer/
├── manifest.json          # Extension configuration
├── background.js          # Service worker (headers, stats)
├── content.js            # Content script (DOM manipulation)
├── inject.js             # Page context script (API overrides)
├── mock_ads.js           # Ad/tracker mocking library
├── blank.js              # Blank redirect target
├── popup.html            # Extension popup UI
├── popup.js              # Popup logic
├── popup.css             # Popup styles
├── rules.json            # Declarative Net Request rules
├── rules_ads.json        # Ad blocking rules
└── icons/                # Extension icons
```

### Building
No build process required. Load directly as unpacked extension.

### Testing
1. Test on https://browserleaks.com/canvas
2. Test on https://coveryourtracks.eff.org/
3. Test on https://cuttlinks.com/ (with test link)
4. Check console for "[The Fooler]" messages

## 🤝 Contributing

Contributions welcome! Please:
1. Test thoroughly before submitting
2. Follow existing code style
3. Document new features
4. Update version numbers

## 📜 License

This project is provided as-is for educational purposes. Use responsibly and in accordance with website terms of service.

## ⚠️ Disclaimer

This extension is designed to protect privacy and improve browsing experience. It should not be used to:
- Violate website terms of service
- Bypass paywalls or premium content
- Engage in fraudulent activity
- Harm website operators

Use at your own risk. The developers are not responsible for any misuse or consequences.

## 🔗 Resources

- [Browser Fingerprinting Guide](https://scrapfly.io/blog/posts/how-browser-fingerprinting-works)
- [Canvas Fingerprinting Analysis](https://blog.octobrowser.net/canvas-audio-and-webgl-an-in-depth-analysis-of-fingerprinting-technologies)
- [Anti-Adblock Bypass Methods](https://copyprogramming.com/howto/how-to-keep-sites-from-detecting-adblock)

---

**Version**: 3.0.0  
**Last Updated**: 2024  
**Status**: Production Ready ✅
