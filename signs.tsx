import { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { SIGNS } from '@/src/data/lessons';
import { SIGN_COMPONENTS } from '@/src/components/DGTSigns';
import { useLang } from '@/src/contexts/LanguageContext';
import { useTranslatedTexts } from '@/src/hooks/useTranslate';
import { C, R, S, SH } from '@/src/theme';

const CATS = ['all','prohibition','warning','obligation','priority','info'] as const;
const COLORS: Record<string,string> = { prohibition:'#ef4444', warning:'#f59e0b', obligation:'#2563eb', info:'#10b981', priority:'#8b5cf6' };

export default function Signs() {
  const router = useRouter(); const { t, lang } = useLang();
  const [filter, setFilter] = useState<typeof CATS[number]>('all');
  const [search, setSearch] = useState(''); const [sel, setSel] = useState<number | null>(null);

  // Build base name/desc per current language (always have a non-null source).
  const baseNames = useMemo(() => SIGNS.map(s => lang === 'en' ? s.n_en : s.n_es), [lang]);
  const baseDescs = useMemo(() => SIGNS.map(s => lang === 'en' ? s.d_en : s.d_es), [lang]);
  const src: 'es' | 'en' = lang === 'en' ? 'en' : 'es';
  const { values: trNames } = useTranslatedTexts(baseNames, src);
  const { values: trDescs } = useTranslatedTexts(baseDescs, src);

  const filtered = SIGNS.map((sg, i) => ({ sg, i, name: trNames[i] || baseNames[i], desc: trDescs[i] || baseDescs[i] })).filter(({ sg, name }) => {
    const matchCat = filter === 'all' || sg.cat === filter;
    return matchCat && (!search || name.toLowerCase().includes(search.toLowerCase()));
  });

  return (
    <SafeAreaView style={{ flex:1, backgroundColor: C.surface }}>
      <ScrollView contentContainerStyle={{ padding: S.md, paddingBottom: 30 }}>
        <TouchableOpacity testID="back-btn" onPress={() => router.back()} style={{ marginBottom: 12 }}><Text style={{ color: C.primary, fontWeight: '700' }}>{t('back')}</Text></TouchableOpacity>
        <Text style={s.h1}>🪧 {t('signs_title')}</Text>
        <Text style={s.sub}>{t('signs_subtitle')}</Text>
        <TextInput testID="signs-search" style={s.input} placeholder={t('search_sign')} placeholderTextColor={C.textLight} value={search} onChangeText={setSearch} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
          {CATS.map(c => (
            <TouchableOpacity key={c} testID={`sign-filter-${c}`} style={[s.chip, filter===c && { backgroundColor: COLORS[c] || C.navy, borderColor: COLORS[c] || C.navy }]} onPress={() => setFilter(c)}>
              <Text style={[s.chipText, filter===c && { color: '#fff' }]}>{c==='all' ? t('all') : t(`cat_${c}` as any)}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={s.grid}>
          {filtered.map(({ sg, i, name, desc }) => {
            const DGT = sg.dgt ? SIGN_COMPONENTS[sg.dgt] : null;
            return (
              <TouchableOpacity key={i} testID={`sign-${i}`} style={[s.signCard, sel===i && { borderColor: COLORS[sg.cat], borderWidth: 2 }]} onPress={() => setSel(sel===i?null:i)}>
                {DGT ? <DGT size={70} {...(sg.dgtArg !== undefined ? { limit: sg.dgtArg } as any : {})} /> : <Text style={{ fontSize: 40 }}>{sg.emoji}</Text>}
                <Text style={s.signName}>{name}</Text>
                <View style={[s.catBadge, { backgroundColor: COLORS[sg.cat]+'22' }]}>
                  <Text style={{ color: COLORS[sg.cat], fontWeight: '800', fontSize: 10 }}>{t(`cat_${sg.cat}` as any)}</Text>
                </View>
                {sel===i && <Text style={s.signDesc}>{desc}</Text>}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  h1: { fontSize: 24, fontWeight: '900', color: C.navy, letterSpacing: -0.5 },
  sub: { color: C.textMuted, marginTop: 2, marginBottom: 12 },
  input: { backgroundColor: '#fff', borderRadius: R.md, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: C.border, color: C.navy },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: R.pill, backgroundColor: '#fff', borderWidth: 1, borderColor: C.border, marginRight: 7 },
  chipText: { fontSize: 12, fontWeight: '700', color: C.navy },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  signCard: { width: '48%', backgroundColor: '#fff', borderRadius: R.md, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: C.border, ...SH.card },
  signName: { fontWeight: '800', color: C.navy, fontSize: 12, textAlign: 'center', marginTop: 8 },
  catBadge: { borderRadius: R.pill, paddingHorizontal: 8, paddingVertical: 2, marginTop: 6 },
  signDesc: { color: C.textMuted, fontSize: 11, marginTop: 8, textAlign: 'center', lineHeight: 16 },
});
