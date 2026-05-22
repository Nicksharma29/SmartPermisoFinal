// Top banner that shows global translation progress when user picks a non-base language.
// Subtle, slim, dismissable. Only visible while bulk translation is in progress.
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { subscribeProgress } from '@/src/hooks/preTranslate';
import { useLang } from '@/src/contexts/LanguageContext';

export default function TranslationStatusBar() {
  const { lang } = useLang();
  const [prog, setProg] = useState<{ done: boolean; current: number; total: number } | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    return subscribeProgress(p => {
      if (p.lang === lang) setProg({ done: p.done, current: p.current, total: p.total });
    });
  }, [lang]);

  // Reset dismiss state when lang changes
  useEffect(() => { setDismissed(false); setProg(null); }, [lang]);

  if (lang === 'es' || lang === 'en') return null;
  if (!prog || prog.done || prog.total === 0 || dismissed) return null;

  const pct = Math.min(100, Math.round((prog.current / Math.max(1, prog.total)) * 100));
  const labels: Record<string, { msg: string; close: string }> = {
    pa: { msg: 'ਅਨੁਵਾਦ ਤਿਆਰ ਕਰ ਰਿਹਾ ਹੈ', close: '✕' },
    ur: { msg: 'ترجمہ تیار ہو رہا ہے', close: '✕' },
    ar: { msg: 'جارٍ تجهيز الترجمة', close: '✕' },
  };
  const L = labels[lang] || labels.ar;

  return (
    <View style={s.bar}>
      <ActivityIndicator size="small" color="#fff" />
      <Text style={s.text}>🌐 {L.msg} · {pct}% ({prog.current}/{prog.total})</Text>
      <TouchableOpacity onPress={() => setDismissed(true)} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
        <Text style={s.close}>{L.close}</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#2563eb', paddingVertical: 6, paddingHorizontal: 12, gap: 10 },
  text: { color: '#fff', fontSize: 12, fontWeight: '700', flex: 1 },
  close: { color: '#fff', fontSize: 14, fontWeight: '900', paddingHorizontal: 4 },
});
