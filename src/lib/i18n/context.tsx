'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, Translations } from './types';
import { en } from './translations/en';
import { ur } from './translations/ur';
import { ps } from './translations/ps';

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  isRtl: boolean;
  direction: 'ltr' | 'rtl';
}

const translationsMap: Record<Language, Translations> = {
  en,
  ur,
  ps,
};

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    const saved = localStorage.getItem('saeed_dairies_lang') as Language;
    if (saved && ['en', 'ur', 'ps'].includes(saved)) {
      setLanguageState(saved);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('saeed_dairies_lang', lang);
  };

  const isRtl = language === 'ur' || language === 'ps';
  const direction: 'ltr' | 'rtl' = isRtl ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.dir = direction;
    document.documentElement.lang = language;
    if (isRtl) {
      document.body.classList.add('font-rtl');
    } else {
      document.body.classList.remove('font-rtl');
    }
  }, [language, direction, isRtl]);

  const value = {
    language,
    setLanguage,
    t: translationsMap[language] || en,
    isRtl,
    direction,
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
}
