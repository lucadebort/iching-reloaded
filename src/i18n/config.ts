import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';
import { en, it } from './locales';

// Detect device language (iOS per-app language settings are reflected here)
const deviceLanguage = getLocales()[0]?.languageCode ?? 'en';

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    it: { translation: it },
  },
  lng: deviceLanguage,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false, // React already handles XSS
  },
  // Flat namespace — single "translation" namespace
  ns: ['translation'],
  defaultNS: 'translation',
});

export default i18n;
