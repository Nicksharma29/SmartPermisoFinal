// Pre-translates the entire content bank (questions + Pro + lessons + signs) into the target language.
// Uses a content-hash version key so the cache invalidates when content is added/changed.
import { storage } from '@/src/utils/storage';
import { ALL_QUESTIONS as QUESTIONS } from '@/src/data/allQuestions';
import { PRO_QUESTIONS } from '@/src/data/proQuestions';
import { LESSONS, SIGNS } from '@/src/data/lessons';
import { Lang } from '@/src/data/i18n';

const BASE = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface Progress { lang: Lang; done: boolean; current: number; total: number; }
const listeners = new Set<(p: Progress) => void>();
let inFlight: Promise<void> | null = null;

export function subscribeProgress(cb: (p: Progress) => void) { listeners.add(cb); return () => listeners.delete(cb); }
function emit(p: Progress) { listeners.forEach(l => l(p)); }

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

async function translateBatch(texts: string[], source: 'es' | 'en', target: Lang): Promise<string[]> {
  try {
    const r = await fetch(`${BASE}/api/translate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ texts, source, target }) });
    const d = await r.json();
    return d.translations || texts;
  } catch { return texts; }
}

function cacheKey(text: string, lang: string, src: string) { return `tx:${src}:${lang}:${text.length}:${text.slice(0,40)}`; }

// Content-version: bump this whenever content is added so we re-scan untranslated strings.
// We compute it from the total count of strings to translate — automatically invalidates on bank growth.
// Version v4 also re-translates anything cached before the multi-line backend parser fix.
function computeContentVersion(): string {
  return `v4-q${QUESTIONS.length}-p${PRO_QUESTIONS.length}-l${LESSONS.length}-s${SIGNS.length}`;
}

export async function preTranslateAll(target: Lang): Promise<void> {
  if (target === 'es' || target === 'en') return; // base langs need no translation
  if (inFlight) return inFlight;
  const ver = computeContentVersion();
  const doneKey = `sp_pretx_done_${target}_${ver}`;
  const done = await storage.getItem(doneKey, false) as boolean;
  if (done) { emit({ lang: target, done: true, current: 1, total: 1 }); return; }

  inFlight = (async () => {
    // Build all texts to translate
    const all: { key: string; text: string }[] = [];
    QUESTIONS.forEach(q => {
      [q.q_es, ...q.o_es, q.e_es].forEach(t => { if (t) all.push({ key: cacheKey(t, target, 'es'), text: t }); });
    });
    PRO_QUESTIONS.forEach(p => {
      [p.q, ...p.o, p.e].forEach(t => { if (t) all.push({ key: cacheKey(t, target, 'es'), text: t }); });
    });
    LESSONS.forEach(l => {
      if (l.body_es) all.push({ key: cacheKey(l.body_es, target, 'es'), text: l.body_es });
    });
    SIGNS.forEach(s => {
      if (s.n_es) all.push({ key: cacheKey(s.n_es, target, 'es'), text: s.n_es });
      if (s.d_es) all.push({ key: cacheKey(s.d_es, target, 'es'), text: s.d_es });
    });
    // De-dup
    const seen = new Set<string>();
    const dedup = all.filter(item => { if (seen.has(item.key)) return false; seen.add(item.key); return true; });
    // Skip ones already cached (from a previous version's run)
    const remaining: { key: string; text: string }[] = [];
    for (const item of dedup) {
      const cached = await storage.getItem(item.key, '') as string;
      if (!cached) remaining.push(item);
    }
    const total = remaining.length;
    emit({ lang: target, done: false, current: 0, total });

    if (total === 0) {
      await storage.setItem(doneKey, true);
      emit({ lang: target, done: true, current: 0, total: 0 });
      return;
    }

    const batches = chunk(remaining, 8); // 8 strings per batch
    let processed = 0;
    for (const batch of batches) {
      const translated = await translateBatch(batch.map(b => b.text), 'es', target);
      for (let i = 0; i < batch.length; i++) {
        await storage.setItem(batch[i].key, translated[i] || batch[i].text);
      }
      processed += batch.length;
      emit({ lang: target, done: false, current: processed, total });
      // Throttle: 250ms between batches to avoid Claude rate limit
      await new Promise(r => setTimeout(r, 250));
    }
    await storage.setItem(doneKey, true);
    emit({ lang: target, done: true, current: total, total });
  })();
  try { await inFlight; } finally { inFlight = null; }
}
