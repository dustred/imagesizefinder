import { Pathnames } from "next-intl/navigation";
import { getLinkHref } from "./utils/buildLink";


export const defaultLocale = 'en' as const;

export const LangOptions = [
  { country: 'English', code: 'en' },
  { country: 'Русский', code: 'ru' },
  { country: '简体中文', code: 'zh' },
  { country: '繁體中文', code: 'zh-TW' },
  { country: 'Español', code: 'es' },
  { country: 'Français', code: 'fr' },
  { country: 'Deutsch', code: 'de' },
  { country: 'Português', code: 'pt' },
  { country: '日本語', code: 'ja' },
  { country: '한국어', code: 'ko' },
  { country: 'العربية', code: 'ar' },
  { country: 'Italiano', code: 'it' },
  { country: 'हिंदी', code: 'hi' },
  { country: 'Bahasa Indonesia', code: 'id' },
  { country: 'Tiếng Việt', code: 'vi' },
  { country: 'Türkçe', code: 'tr' },
  { country: 'Polski', code: 'pl' },
  { country: 'Nederlands', code: 'nl' },
  { country: 'ภาษาไทย', code: 'th' },
  { country: 'Українська', code: 'uk' },
  { country: 'বাংলা', code: 'bn' },
  { country: 'Bahasa Melayu', code: 'ms' },
  { country: 'Dansk', code: 'da' },
]

export const locales = [
  "en",
  "es",
  "fr",
  "de",
  "it",
  "pt",
  "ru",
  "ja",
  "ko",
  "th",
  "tr",
  "vi",
  "zh",
  "zh-TW",
  "ar",
  "hi",
  "id",
  "nl",
  "pl",
  "uk",
  "bn",
  "ms",
  "da"
] as const;

// Supplement localeToLanguage
const localeToLanguage: Record<string, string> = {
  'ar': 'العربية',
  'bn': 'বাংলা',
  'cs': 'Čeština',
  'da': 'Dansk',
  'de': 'Deutsch',
  'el': 'Ελληνικά',
  'en': 'English',
  'es': 'Español',
  'fi': 'Suomi',
  'fr': 'Français',
  'he': 'עברית',
  'hi': 'हिन्दी',
  'hu': 'Magyar',
  'id': 'Bahasa Indonesia',
  'it': 'Italiano',
  'ja': '日本語',
  'ko': '한국어',
  'ms': 'Bahasa Melayu',
  'nl': 'Nederlands',
  'no': 'Norsk',
  'pl': 'Polski',
  'pt': 'Português',
  'ro': 'Română',
  'ru': 'Русский',
  'sk': 'Slovenčina',
  'sv': 'Svenska',
  'th': 'ภาษาไทย',
  'tr': 'Türkçe',
  'uk': 'Українська',
  'vi': 'Tiếng Việt',
  'zh': '简体中文',
  'zh-TW': '繁體中文'
};


export const generateLanguageAlternates = (siteUrl: string, page: string, currentLocale: string) => {
  const alternates: Record<string, string> = {};

  locales.forEach(locale => {
    // if (locale !== currentLocale) {
    //   alternates[locale] = `${siteUrl}${getLinkHref(locale, page)}`;
    // }

    alternates[locale] = `${siteUrl}${getLinkHref(locale, page)}`;
  });

  alternates['x-default'] = `${siteUrl}${getLinkHref(defaultLocale, page)}`;

  return alternates;
}


// Add a new helper function
export function getLanguageNameFromLocale(locale: string): string {
  return localeToLanguage[locale] || locale;
}

// Multi-language path mapping
export const pathnames: Pathnames<typeof locales> = {
  '/': '/',
};

// export const localePrefix: LocalePrefix<typeof locales> = 'always';

// Use the default: `always`
export const localePrefix = 'as-needed';

export const port = process.env.PORT || 3000;

// process.env.VERCEL_URL
export const host = process.env.NEXT_PUBLIC_SITE_URL
  ? `${process.env.NEXT_PUBLIC_SITE_URL}`
  : `http://localhost:${port}`;
