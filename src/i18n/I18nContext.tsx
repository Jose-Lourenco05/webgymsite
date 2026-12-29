import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { Lang } from '@/i18n/strings';
import { STRINGS } from '@/i18n/strings';

interface I18nContext {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: typeof STRINGS.en;
}

const I18nContext = createContext<I18nContext | null>(null);

const FALLBACK: I18nContext = {
  lang: 'en',
  setLang: () => {},
  t: STRINGS.en,
};

interface I18nProviderProps {
  children: ReactNode;
}

export function I18nProvider({ children }: I18nProviderProps) {
  const [lang, setLang] = useState<Lang>('en');
  return (
    <I18nContext.Provider value={{ lang, setLang, t: STRINGS[lang] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  // Fall back to English instead of crashing if a component renders
  // outside the provider (e.g. during a hot-reload edge case).
  return useContext(I18nContext) ?? FALLBACK;
}
