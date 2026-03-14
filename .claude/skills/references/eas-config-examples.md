# EAS Configuration Examples

## Complete eas.json Examples

### Standard App (iOS + Android)

```json
{
  "cli": {
    "version": ">= 5.0.0",
    "appVersionSource": "remote"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "channel": "development",
      "ios": {
        "simulator": false
      },
      "env": {
        "APP_ENV": "development"
      }
    },
    "preview": {
      "distribution": "internal",
      "channel": "preview",
      "env": {
        "APP_ENV": "staging"
      }
    },
    "production": {
      "channel": "production",
      "autoIncrement": true,
      "env": {
        "APP_ENV": "production"
      }
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "your@email.com",
        "ascAppId": "1234567890"
      },
      "android": {
        "track": "internal"
      }
    }
  }
}
```

### With Custom Native Configuration

```json
{
  "build": {
    "production": {
      "ios": {
        "image": "macos-sonoma-14.4-xcode-15.3",
        "cocoapods": "1.15.2",
        "resourceClass": "m-medium"
      },
      "android": {
        "image": "ubuntu-22.04-jdk-17-ndk-r25b",
        "ndk": "25.1.8937393",
        "gradleCommand": ":app:bundleRelease",
        "resourceClass": "medium"
      }
    }
  }
}
```

### Monorepo Setup

```json
{
  "build": {
    "production": {
      "node": "18.18.0",
      "pnpm": "8.9.0",
      "ios": {
        "cocoapods": "1.14.3"
      }
    }
  }
}
```

With `package.json`:
```json
{
  "scripts": {
    "eas-build-pre-install": "cd ../.. && pnpm install"
  }
}
```

## app.config.js Dynamic Configuration

```javascript
export default ({ config }) => {
  const isDev = process.env.APP_ENV === 'development';
  const isPreview = process.env.APP_ENV === 'staging';
  
  return {
    ...config,
    name: isDev ? 'MyApp (Dev)' : isPreview ? 'MyApp (Preview)' : 'MyApp',
    ios: {
      ...config.ios,
      bundleIdentifier: isDev 
        ? 'com.company.myapp.dev'
        : isPreview 
        ? 'com.company.myapp.preview'
        : 'com.company.myapp',
    },
    android: {
      ...config.android,
      package: isDev
        ? 'com.company.myapp.dev'
        : isPreview
        ? 'com.company.myapp.preview'
        : 'com.company.myapp',
    },
    extra: {
      eas: {
        projectId: 'your-project-id',
      },
      apiUrl: isDev 
        ? 'https://api-dev.example.com'
        : isPreview
        ? 'https://api-staging.example.com'
        : 'https://api.example.com',
    },
  };
};
```

## Config Plugins

### Custom plugin for iOS plist

```javascript
// plugins/withCustomPlist.js
const { withInfoPlist } = require('@expo/config-plugins');

module.exports = function withCustomPlist(config) {
  return withInfoPlist(config, (config) => {
    config.modResults.NSCameraUsageDescription = 
      'This app uses the camera to scan QR codes';
    config.modResults.ITSAppUsesNonExemptEncryption = false;
    return config;
  });
};
```

In app.config.js:
```javascript
{
  "plugins": [
    "./plugins/withCustomPlist"
  ]
}
```

### Custom Android permissions

```javascript
// plugins/withAndroidPermissions.js
const { withAndroidManifest } = require('@expo/config-plugins');

module.exports = function withAndroidPermissions(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;
    
    // Add permission
    manifest['uses-permission'] = manifest['uses-permission'] || [];
    manifest['uses-permission'].push({
      $: { 'android:name': 'android.permission.VIBRATE' }
    });
    
    return config;
  });
};
```

## Runtime Versions

### Fingerprint-based (recommended)

```json
{
  "build": {
    "production": {
      "channel": "production"
    }
  }
}
```

In app.json:
```json
{
  "expo": {
    "runtimeVersion": {
      "policy": "fingerprint"
    }
  }
}
```

### Manual versioning

```json
{
  "expo": {
    "runtimeVersion": "1.0.0"
  }
}
```

Increment when native code changes.

## Credentials Management

### Let EAS manage (recommended for most)
```bash
eas credentials
# Select platform → manage automatically
```

### Use existing certificates
```json
{
  "build": {
    "production": {
      "ios": {
        "credentialsSource": "local"
      }
    }
  }
}
```

With `credentials.json`:
```json
{
  "ios": {
    "provisioningProfilePath": "./certs/profile.mobileprovision",
    "distributionCertificate": {
      "path": "./certs/cert.p12",
      "password": "CERT_PASSWORD"
    }
  }
}
```

## Resource Classes

| Class | vCPU | RAM | Use for |
|-------|------|-----|---------|
| default | 2 | 8GB | Most apps |
| medium | 4 | 16GB | Larger apps |
| m-medium (iOS) | M1, 4 cores | 14GB | Complex iOS builds |
| large | 8 | 32GB | Monorepos, many deps |

```json
{
  "build": {
    "production": {
      "resourceClass": "large",
      "ios": {
        "resourceClass": "m-medium"
      }
    }
  }
}
```