// Custom hook to translate text to current language with backend cache.
// Returns original text immediately, then updates with translation.
import { useState, useEffect } from 'react';
import { storage } from '@/src/utils/storage';
import { useLang } from '@/src/contexts/LanguageContext';

const BASE = process.env.EXPO_PUBLIC_BACKEND_URL || '';
const memCache = new Map<string, string>();

function cacheKey(text: string, lang: string, src: string) {
  return `tx:${src}:${lang}:${text.length}:${text.slice(0,40)}`;
}

export function useTranslatedTexts(texts: string[], source: 'es' | 'en' = 'es'): { values: string[]; loading: boolean } {
  const { lang } = useLang();
  const [values, setValues] = useState<string[]>(texts);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (lang === source) { setValues(texts); setLoading(false); return; }
    // For English-source items if we have es+en already prepared, caller handles it; this hook handles non-base languages.
    let alive = true;
    const run = async () => {
      // Try memory + disk cache
      const cached = await Promise.all(texts.map(async (txt) => {
        const k = cacheKey(txt, lang, source);
        if (memCache.has(k)) return memCache.get(k)!;
        const disk = await storage.getItem(k, '') as string;
        if (disk) { memCache.set(k, disk); return disk; }
        return null;
      }));
      if (cached.every(c => c !== null)) {
        if (alive) { setValues(cached as string[]); setLoading(false); }
        return;
      }
      setLoading(true);
      // Retry with exponential backoff: 1s, 2s, 4s — graceful failure mode
      const attempt = async (tries: number): Promise<string[] | null> => {
        try {
          const res = await fetch(`${BASE}/api/translate`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ texts, source, target: lang }),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          if (Array.isArray(data.translations) && data.translations.length === texts.length) {
            return data.translations as string[];
          }
          throw new Error('bad_payload');
        } catch (e) {
          if (tries <= 0) return null;
          await new Promise(r => setTimeout(r, (4 - tries) * 1000));
          return attempt(tries - 1);
        }
      };
      const out = await attempt(2); // 3 total attempts
      if (alive && out) {
        setValues(out);
        for (let i = 0; i < texts.length; i++) {
          const k = cacheKey(texts[i], lang, source);
          memCache.set(k, out[i]);
          storage.setItem(k, out[i]);
        }
      } else if (alive) {
        // graceful: keep showing originals if all retries failed
        setValues(texts);
      }
      if (alive) setLoading(false);
    };
    run();
    return () => { alive = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, texts.join('|')]);

  return { values, loading };
}
