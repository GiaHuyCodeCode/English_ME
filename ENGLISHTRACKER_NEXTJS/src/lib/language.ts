/**
 * One server teaches one language. NEXT_PUBLIC_APP_LANGUAGE (fixed when the site is built) must match
 * APP_LANGUAGE on the backend (config/AppLanguage.java).
 */
export type AppLanguage = 'en' | 'zh' | 'ja';

const PROFILES = {
  en: { code: 'en', locale: 'en-US', htmlLang: 'en', name: 'tiếng Anh', brand: 'Mê English' },
  zh: { code: 'zh', locale: 'zh-CN', htmlLang: 'zh-CN', name: 'tiếng Trung', brand: 'Mê 中文' },
  ja: { code: 'ja', locale: 'ja-JP', htmlLang: 'ja', name: 'tiếng Nhật', brand: 'Mê 日本語' },
} as const;

/** A misspelt value stops the build: falling back to English would mix a wrong interface into another server. */
export function languageProfile(value?: string) {
  const code = value?.trim().toLowerCase() || 'en';
  if (code !== 'en' && code !== 'zh' && code !== 'ja') throw new Error(`NEXT_PUBLIC_APP_LANGUAGE must be en, zh or ja, not "${value}"`);
  return PROFILES[code];
}

export const LANGUAGE = languageProfile(process.env.NEXT_PUBLIC_APP_LANGUAGE);

/** 'Tiếng Anh', for titles. */
export const LANGUAGE_TITLE = `T${LANGUAGE.name.slice(1)}`;

/** IPA, the double-click dictionary, the AI voices and the sample decks only exist for English. */
export const IS_ENGLISH = LANGUAGE.code === 'en';
