const IS_DEV = process.env.APP_VARIANT === 'development';
const APP_GROUP = IS_DEV
  ? 'group.com.synchronicity.iching.dev'
  : 'group.com.synchronicity.iching';

/** @type {import('@bacons/apple-targets').Config} */
module.exports = {
  type: "widget",
  name: "ichingwidget",
  displayName: "I Ching Oracle",
  colors: {
    $accent: "#d4af37",
    $widgetBackground: "#0a0a0f",
  },
  frameworks: ["SwiftUI", "WidgetKit"],
  entitlements: {
    "com.apple.security.application-groups": [APP_GROUP],
  },
  deploymentTarget: "16.0",
  bundleIdentifier: ".widget",
};
