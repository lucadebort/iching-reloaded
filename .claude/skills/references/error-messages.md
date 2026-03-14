# Expo Error Messages & Solutions

## Expo Go / Development Server

### "Network response timed out"

**Cause:** Phone cannot reach the development server.

**Fixes:**
1. Same WiFi network (check both devices)
2. Disable firewall temporarily
3. Disconnect VPN
4. Try tunnel: `npx expo start --tunnel`
5. Try explicit host: `npx expo start --host YOUR_LOCAL_IP`

---

### "Could not connect to development server"

**Cause:** Metro bundler not running or unreachable.

**Fixes:**
```bash
# Restart everything
npx expo start --clear

# Check if Metro is bound correctly
# Look for: Metro waiting on exp://192.168.x.x:8081

# Test connectivity from phone browser
# Visit http://192.168.x.x:8081
```

---

### "Unable to resolve module"

**Cause:** Module not installed or Metro cache stale.

**Fixes:**
```bash
rm -rf node_modules
npm install
npx expo start --clear
```

If specific module:
```bash
npx expo install <module-name>
```

---

### "Invariant Violation: Module X requires main queue setup"

**Cause:** Native module requires main thread initialization (iOS).

**Fix:** Usually a library bug. Check for updates:
```bash
npx expo install <library-name>@latest
```

---

### "SDK version mismatch"

**Cause:** App was built with different SDK than Expo Go supports.

**Fixes:**
```bash
# Check your SDK version
cat app.json | grep sdkVersion

# Update Expo Go on your device

# Or align SDK:
npx expo install expo@<version>
npx expo install --fix
```

---

## EAS Build Errors

### iOS: "Provisioning profile does not match"

**Cause:** Certificate/profile mismatch or expired.

**Fix:**
```bash
# Reset iOS credentials
eas credentials --platform ios
# Select "Remove" then rebuild - EAS creates new ones
```

---

### iOS: "Code signing is required"

**Cause:** Missing or misconfigured code signing.

**Fix:**
```bash
# Let EAS manage
eas credentials --platform ios
# Choose "Build Credentials" → "Manage"
# Select "Let Expo handle it"
```

---

### iOS: "Command PhaseScriptExecution failed"

**Cause:** Build script error, often CocoaPods.

**Fixes:**
1. Check logs for specific error
2. Add to eas.json:
```json
{
  "build": {
    "production": {
      "ios": {
        "cocoapods": "1.15.2"
      }
    }
  }
}
```

3. If Hermes related:
```json
{
  "expo": {
    "jsEngine": "hermes"
  }
}
```

---

### iOS: "No such module 'ExpoModulesCore'"

**Cause:** Expo modules not properly installed.

**Fixes:**
```bash
npx expo install expo
npx expo prebuild --clean
```

---

### Android: "Execution failed for task ':app:processReleaseResources'"

**Cause:** Resource compilation error, often images or strings.

**Fixes:**
1. Check all images are valid
2. Check `android/app/src/main/res` for corrupt files
3. Clean and rebuild:
```bash
cd android && ./gradlew clean && cd ..
eas build --platform android
```

---

### Android: "INSTALL_FAILED_UPDATE_INCOMPATIBLE"

**Cause:** Different signing key than installed app.

**Fix:**
1. Uninstall existing app from device
2. Or use same keystore as before

---

### Android: "java.lang.OutOfMemoryError"

**Cause:** Gradle needs more memory.

**Fix:**
```json
{
  "build": {
    "production": {
      "android": {
        "gradleCommand": ":app:bundleRelease",
        "resourceClass": "large"
      }
    }
  }
}
```

---

### "Error: Cannot find native module 'X'"

**Cause:** Native module not linked or config plugin missing.

**Fixes:**
1. Add config plugin to app.json:
```json
{
  "plugins": ["module-name"]
}
```

2. Rebuild:
```bash
eas build --platform all
```

---

## EAS Update Errors

### "No compatible update available"

**Cause:** Runtime version mismatch.

**Checks:**
```bash
# Check current runtime version in built app
# vs runtime version of published update

# Publish with correct channel
eas update --branch <correct-channel>
```

---

### "Update check failed"

**Cause:** Network issue or misconfigured update URL.

**Fixes:**
1. Check `expo-updates` is installed
2. Verify eas.json has correct channel
3. Check app.json has:
```json
{
  "updates": {
    "url": "https://u.expo.dev/YOUR-PROJECT-ID"
  },
  "runtimeVersion": {
    "policy": "fingerprint"
  }
}
```

---

## Metro Bundler

### "EADDRINUSE: address already in use :::8081"

**Cause:** Port already used by another process.

**Fix:**
```bash
# Find and kill
lsof -i :8081
kill -9 <PID>

# Or use different port
npx expo start --port 8082
```

---

### "EMFILE: too many open files"

**Cause:** System file descriptor limit reached.

**Fix (macOS):**
```bash
# Temporary
ulimit -n 10240

# Permanent - add to ~/.zshrc or ~/.bashrc
echo 'ulimit -n 10240' >> ~/.zshrc
```

---

### "Watchman error: A]"

**Cause:** Watchman process corrupted.

**Fix:**
```bash
watchman watch-del-all
watchman shutdown-server
rm -rf $TMPDIR/metro-*
npx expo start --clear
```

---

## React Native / JavaScript

### "Unhandled promise rejection"

**Cause:** Async error not caught.

**Fix:** Add error handling:
```javascript
async function fetchData() {
  try {
    const res = await fetch(url);
    return res.json();
  } catch (error) {
    console.error('Fetch failed:', error);
    // Handle gracefully
  }
}
```

---

### "VirtualizedLists should never be nested"

**Cause:** FlatList/ScrollView inside another ScrollView.

**Fix:** Remove outer ScrollView or use `ListHeaderComponent` / `ListFooterComponent` on the FlatList.

---

### "Text strings must be rendered within a <Text> component"

**Cause:** Raw text outside Text component.

**Common cause:**
```jsx
// ❌ Bad - conditional might render empty string
{condition && "text"}

// ✅ Good
{condition && <Text>text</Text>}
{condition ? <Text>text</Text> : null}
```