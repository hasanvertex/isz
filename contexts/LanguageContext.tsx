
import React, { createContext, useState, useContext, useEffect } from 'react';
import { en } from '../locales/en.ts';
import { ar } from '../locales/ar.ts';

type Language = 'en' | 'ar';

// A simple key-value structure for translations. Can be nested.
type Translations = { [key: string]: string | Translations };

const translations: { [key in Language]: Translations } = {
  en,
  ar,
};

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string, options?: { [key: string]: string | number }) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Function to get a nested property from an object using a dot-notation string
const getNestedTranslation = (obj: Translations, key: string): string | undefined => {
    const keys = key.split('.');
    let result: string | Translations | undefined = obj;
    for (const k of keys) {
        if (typeof result === 'object' && result !== null && k in result) {
            result = result[k] as string | Translations;
        } else {
            return undefined;
        }
    }
    return typeof result === 'string' ? result : undefined;
}


export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const t = (key: string, options?: { [key: string]: string | number }): string => {
    let translation = getNestedTranslation(translations[language], key) || getNestedTranslation(translations['en'], key) || key;

    if (options) {
        Object.keys(options).forEach(optKey => {
            translation = translation.replace(`{{${optKey}}}`, String(options[optKey]));
        });
    }

    return translation;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
};