const IS_DEV = process.env.APP_VARIANT === 'development';

// Read the base config from app.json
const baseConfig = require('./app.json').expo;

// Dev builds skip the widget target (no need to register App Groups in Dev Portal)
const plugins = IS_DEV
  ? baseConfig.plugins.filter(p => (Array.isArray(p) ? p[0] : p) !== '@bacons/apple-targets')
  : baseConfig.plugins;

module.exports = () => {
  return {
    ...baseConfig,
    name: IS_DEV ? 'I Ching (Dev)' : baseConfig.name,
    scheme: IS_DEV ? 'iching-dev' : baseConfig.scheme,
    plugins,
    extra: {
      ...baseConfig.extra,
      isDevBuild: IS_DEV,
    },
    ios: {
      ...baseConfig.ios,
      bundleIdentifier: IS_DEV
        ? 'com.synchronicity.iching.dev'
        : baseConfig.ios.bundleIdentifier,
      // Dev doesn't need App Groups (no widget)
      entitlements: IS_DEV
        ? undefined
        : baseConfig.ios.entitlements,
    },
    android: {
      ...baseConfig.android,
      package: IS_DEV
        ? 'com.synchronicity.iching.dev'
        : baseConfig.android.package,
    },
  };
};
