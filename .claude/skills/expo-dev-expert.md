---
name: expo-dev-expert
description: Expert guidance for Expo and EAS development workflows. Use when troubleshooting Expo Go connectivity issues (device can't reach server, QR code not working, network errors), configuring EAS Build/Submit/Update, debugging development server problems, or optimizing Expo project setup. Triggers on "Expo Go not working", "can't connect to dev server", "EAS build failing", "expo start problems", or any Expo/EAS configuration questions.
---

# Expo Dev Expert

Troubleshooting and configuration guidance for Expo CLI, Expo Go, and EAS.

## Quick Diagnosis

**What's the problem?**

| Symptom | Jump to |
|---------|---------|
| iPhone/Android can't connect to dev server | → Section 1 |
| QR code doesn't work | → Section 1.2 |
| `expo start` fails or hangs | → Section 2 |
| EAS build fails | → Section 3 |
| EAS build succeeds but app crashes | → Section 3.4 |
| OTA updates not working | → Section 4 |

---

## 1. Expo Go Connectivity Issues

### 1.1 Network Troubleshooting Checklist

Run through in order—stop when fixed:

```
□ Same WiFi network?
  → Phone and computer MUST be on same network
  → Corporate/university networks often block traffic between devices
  → Try phone hotspot as test (phone hotspot → computer connects to it)

□ Firewall blocking?
  → macOS: System Settings → Network → Firewall → disable temporarily
  → Windows: Windows Defender Firewall → Turn off (test only)
  → Linux: sudo ufw disable (test only)

□ VPN running?
  → Disconnect VPN on computer AND phone
  → VPNs route traffic differently, breaking local connections

□ Try tunnel mode:
  → npx expo start --tunnel
  → Requires: npx expo install @expo/ngrok
  → Slower but bypasses all local network issues

□ Try explicit host:
  → Find your computer's local IP: 
     macOS/Linux: ifconfig | grep "inet " | grep -v 127.0.0.1
     Windows: ipconfig | findstr IPv4
  → npx expo start --host <your-ip>
  → Example: npx expo start --host 192.168.1.42
```

### 1.2 QR Code Issues

**QR code scans but nothing happens:**
```bash
# Clear Expo Go cache
# On device: shake → "Reload" or reinstall Expo Go

# Restart with clear cache
npx expo start --clear
```

**Camera can't scan QR code:**
- Increase screen brightness
- Try manual entry: In Expo Go → "Enter URL manually" → type `exp://192.168.x.x:8081`

**Wrong URL in QR code:**
```bash
# Force LAN mode with specific interface
npx expo start --lan --host 192.168.1.42
```

### 1.3 "Network response timed out" / "Could not connect to server"

**Step 1: Verify server is running**
```bash
# In terminal, confirm you see:
# › Metro waiting on exp://192.168.x.x:8081

# Test from computer browser:
# Visit http://192.168.x.x:8081 - should show Metro page
```

**Step 2: Test phone → computer connectivity**
```bash
# On phone, open Safari/Chrome and visit:
http://192.168.x.x:8081

# If this fails → network/firewall issue
# If this works → Expo Go app issue, reinstall it
```

**Step 3: Port issues**
```bash
# Check if port 8081 is in use
lsof -i :8081

# Kill stuck process
kill -9 <PID>

# Or use different port
npx expo start --port 8082
```

### 1.4 Connection Mode Reference

| Mode | Command | Use when |
|------|---------|----------|
| LAN | `--lan` (default) | Same network, no firewall |
| Tunnel | `--tunnel` | Corporate networks, different networks |
| Localhost | `--localhost` | Emulator/simulator only |

---

## 2. Development Server Issues

### 2.1 `expo start` Hangs or Fails

**Clear everything and restart:**
```bash
# Nuclear option - clears all caches
rm -rf node_modules
rm -rf .expo
rm -rf ~/.expo
npm cache clean --force   # or: yarn cache clean
npm install
npx expo start --clear
```

**Metro bundler stuck:**
```bash
# Kill Metro processes
pkill -f metro

# Clear Metro cache specifically
rm -rf $TMPDIR/metro-*
rm -rf $TMPDIR/haste-map-*
```

### 2.2 "Cannot find module" Errors

```bash
# Reinstall and clear
rm -rf node_modules
rm package-lock.json   # or yarn.lock
npm install
npx expo start --clear
```

### 2.3 Version Mismatches

```bash
# Check for issues
npx expo-doctor

# Fix SDK version mismatches
npx expo install --fix

# Upgrade to latest compatible versions
npx expo install expo@latest
npx expo install --fix
```

---

## 3. EAS Build

### 3.1 Initial Setup

```bash
# Install EAS CLI globally
npm install -g eas-cli

# Login
eas login

# Configure project (creates eas.json)
eas build:configure
```

### 3.2 eas.json Configuration

```json
{
  "cli": { "version": ">= 5.0.0" },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "ios": { "simulator": false },
      "channel": "development"
    },
    "preview": {
      "distribution": "internal",
      "channel": "preview"
    },
    "production": {
      "channel": "production"
    }
  },
  "submit": {
    "production": {}
  }
}
```

**Build profiles explained:**
- `development` → Includes dev tools, for testing with `expo-dev-client`
- `preview` → Production-like but for internal testers (TestFlight/internal track)
- `production` → App Store / Play Store submission

### 3.3 Common Build Commands

```bash
# Development build (for dev client)
eas build --profile development --platform ios
eas build --profile development --platform android

# Preview build (internal testing)
eas build --profile preview --platform all

# Production build
eas build --profile production --platform all

# Build locally (no EAS servers)
eas build --local --profile development --platform ios
```

### 3.4 Build Failures

**Check logs first:**
```bash
# View detailed logs
eas build:view

# Or from link in terminal output
```

**Common iOS failures:**

| Error | Fix |
|-------|-----|
| Provisioning profile | Run `eas credentials` → manage iOS |
| Code signing | Let EAS manage: `eas credentials --platform ios` |
| Pod install failed | Add to eas.json: `"ios": { "cocoapods": "1.14.0" }` |
| Xcode version | Add: `"ios": { "image": "macos-ventura-13.6-xcode-15.2" }` |

**Common Android failures:**

| Error | Fix |
|-------|-----|
| Keystore issues | `eas credentials --platform android` |
| Gradle OOM | Add `"android": { "gradleCommand": ":app:bundleRelease -Dorg.gradle.jvmargs=-Xmx4g" }` |
| NDK not found | Specify in eas.json: `"android": { "ndk": "25.1.8937393" }` |

### 3.5 Build Succeeds but App Crashes

```bash
# Check native dependencies need config plugins
npx expo-doctor

# Look for missing plugins in app.json/app.config.js
# Every native module needs a plugin entry:
{
  "expo": {
    "plugins": [
      "expo-camera",
      ["expo-image-picker", { "photosPermission": "..." }]
    ]
  }
}
```

---

## 4. EAS Update (OTA)

### 4.1 Setup

```bash
# Install
npx expo install expo-updates

# Configure
eas update:configure
```

### 4.2 Publishing Updates

```bash
# Push update to channel
eas update --branch production --message "Bug fix"

# Push to preview testers
eas update --branch preview --message "New feature test"
```

### 4.3 Updates Not Appearing

```
□ Correct channel? Check eas.json profile → channel matches branch
□ App built with updates? Ensure expo-updates in dependencies
□ Matching runtime version? Must match between build and update
□ Check update status: eas update:list
```

---

## 5. Environment Setup Checklist

### macOS

```bash
# Required
xcode-select --install
brew install node watchman

# For iOS builds
# Install Xcode from App Store
sudo xcode-select -s /Applications/Xcode.app

# For EAS local builds
brew install fastlane
```

### Windows

```bash
# Required
# Install Node.js LTS from nodejs.org

# For Android
# Install Android Studio
# Set ANDROID_HOME environment variable

# Recommended
npm install -g expo-cli eas-cli
```

### Verify Setup

```bash
# Check everything
npx expo-doctor

# Check EAS
eas diagnostics
```

---

## Quick Reference

| Task | Command |
|------|---------|
| Start dev server | `npx expo start` |
| Clear cache start | `npx expo start --clear` |
| Tunnel mode | `npx expo start --tunnel` |
| Check issues | `npx expo-doctor` |
| Install compatible deps | `npx expo install --fix` |
| Build development | `eas build -p ios --profile development` |
| Build production | `eas build -p all --profile production` |
| Push OTA update | `eas update --branch production` |
| View credentials | `eas credentials` |
| View build logs | `eas build:list` then `eas build:view` |

## References

See `references/eas-config-examples.md` for advanced eas.json configurations.
See `references/error-messages.md` for specific error message solutions.