import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { I18nManager, Platform } from 'react-native';
import { storage } from '@/src/utils/storage';
import { I18N, Lang, RTL_LANGS } from '@/src/data/i18n';
import { preTranslateAll } from '@/src/hooks/preTranslate';
import { setScenarioLang } from '@/src/components/QuestionScenarios';

interface Ctx { lang: Lang; setLang: (l: Lang) => Promise<void>; t: (k: string) => string; isRTL: boolean; }
const LanguageContext = createContext<Ctx>({ lang: 'es', setLang: async () => {}, t: (k) => k, isRTL: false });

// Apply RTL on both native and web. On web, RN's I18nManager is a no-op, so we
// directly set document.documentElement.dir so CSS/layout flow flips properly.
function applyRTL(target: boolean) {
  try {
    I18nManager.allowRTL(target);
    I18nManager.forceRTL(target);
  } catch {}
  if (Platform.OS === 'web') {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const doc: any = (globalThis as any).document;
      if (doc && doc.documentElement) {
        doc.documentElement.setAttribute('dir', target ? 'rtl' : 'ltr');
      }
    } catch {}
  }
}

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Lang>('es');
  useEffect(() => { (async () => {
    const saved = await storage.getItem('sp_lang', 'es') as Lang;
    if (saved && I18N[saved]) {
      setLangState(saved);
      setScenarioLang(saved);
      applyRTL(RTL_LANGS.includes(saved));
      if (saved !== 'es' && saved !== 'en') { preTranslateAll(saved).catch(() => {}); }
    }
  })(); }, []);
  const setLang = async (l: Lang) => {
    setLangState(l);
    setScenarioLang(l);
    await storage.setItem('sp_lang', l);
    applyRTL(RTL_LANGS.includes(l));
    if (l !== 'es' && l !== 'en') { preTranslateAll(l).catch(() => {}); }
  };
  const t = (k: string) => I18N[lang]?.[k] ?? I18N.en[k] ?? k;
  return <LanguageContext.Provider value={{ lang, setLang, t, isRTL: RTL_LANGS.includes(lang) }}>{children}</LanguageContext.Provider>;
};

export const useLang = () => useContext(LanguageContext);
