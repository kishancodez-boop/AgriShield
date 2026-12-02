import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enTranslation from './locales/en/translation.json';
import knTranslation from './locales/kn/translation.json';
import hiTranslation from './locales/hi/translation.json';

export type SupportedLanguage = 'en' | 'kn' | 'hi';

export interface LanguageOption {
  code: SupportedLanguage;
  label: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', label: 'English' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'hi', label: 'हिन्दी' },
];

export const LANGUAGE_STORAGE_KEY = 'agrishield_language';

const isSupportedLanguage = (value: string | null): value is SupportedLanguage => {
  return value === 'en' || value === 'kn' || value === 'hi';
};

const getInitialLanguage = (): SupportedLanguage => {
  if (typeof window === 'undefined') {
    return 'en';
  }
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isSupportedLanguage(saved) ? saved : 'en';
  } catch {
    return 'en';
  }
};

const initialLanguage = getInitialLanguage();

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: enTranslation },
    kn: { translation: knTranslation },
    hi: { translation: hiTranslation },
  },
  lng: initialLanguage,
  fallbackLng: 'en',
  supportedLngs: ['en', 'kn', 'hi'],
  interpolation: {
    escapeValue: false,
  },
});

if (typeof document !== 'undefined') {
  document.documentElement.lang = initialLanguage;
}

i18n.on('languageChanged', (lng: string) => {
  if (!isSupportedLanguage(lng)) return;

  if (typeof document !== 'undefined') {
    document.documentElement.lang = lng;
  }

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lng);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }
});

export default i18n;
