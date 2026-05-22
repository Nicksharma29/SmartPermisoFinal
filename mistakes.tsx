import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '@/src/contexts/AuthContext';
import { useLang } from '@/src/contexts/LanguageContext';
import { ALL_QUESTIONS as QUESTIONS, CATEGORIES } from '@/src/data/allQuestions';
import { C, R, S, SH } from '@/src/theme';

export default function Mistakes() {
  const router = useRouter(); const { t, lang } = useLang();
  const { history } = useAuth();
  const wrongIds = Array.from(new Set(history.flatMap(h => h.wrong)));
  const wrongQs = wrongIds.map(i => QUESTIONS[i]).filter(Boolean);
  const [picked, setPicked] = useState<Record<number,number>>({});

  return (
    <SafeAreaView style={{ flex:1, backgroundColor: C.surface }}>
      <ScrollView contentContainerStyle={{ padding: S.md, paddingBottom: 30 }}>
        <TouchableOpacity testID="back-btn" onPress={() => router.back()} style={{ marginBottom: 12 }}><Text style={{ color: C.primary, fontWeight: '700' }}>{t('back')}</Text></TouchableOpacity>
        <Text style={s.h1}>🔁 {t('mistakes_title')}</Text>
        {wrongQs.length === 0 ? (
          <View style={{ alignItems: 'center', marginTop: 60 }}>
            <Text style={{ fontSize: 60 }}>🎉</Text>
            <Text style={s.empty}>{t('no_mistakes')}</Text>
          </View>
        ) : (
          <>
            <Text style={s.sub}>{wrongQs.length} {t('mistakes_subtitle_pre')}</Text>
            {wrongQs.map((q, idx) => {
              const ans = picked[idx]; const answered = ans !== undefined;
              const cat = CATEGORIES.find(c => c.id === q.cat)!;
              return (
                <View key={q.id} style={s.card}>
                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                    <Text style={{ fontSize: 22 }}>{q.emoji}</Text>
                    <View style={[s.catBadge, { backgroundColor: cat.color }]}><Text style={{ color: '#fff', fontWeight: '800', fontSize: 10 }}>{t(`cat_${q.cat}` as any)}</Text></View>
                  </View>
                  <Text style={s.qText}>{lang==='es'?q.q_es:q.q_en}</Text>
                  {(lang==='es'?q.o_es:q.o_en).map((opt, i) => {
                    let bg='#fff', border=C.border, color=C.navy;
                    if (answered) { if (i===q.correct) { bg=C.successLight; border=C.success; color='#166534'; } else if (i===ans) { bg=C.errorLight; border=C.error; color='#991b1b'; } }
                    return <TouchableOpacity key={i} testID={`mistake-opt-${idx}-${i}`} style={[s.opt, { backgroundColor: bg, borderColor: border }]} disabled={answered} onPress={() => setPicked(p => ({...p, [idx]: i}))}>
                      <Text style={[s.optText, { color }]}><Text style={{ fontWeight: '900' }}>{['A','B','C','D'][i]}.</Text> {opt}</Text>
                    </TouchableOpacity>;
                  })}
                  {answered && <View style={s.expl}><Text style={{ color: C.primary, fontWeight: '800', marginBottom: 3, fontSize: 12 }}>💡 {t('explanation')}</Text><Text style={{ color: C.navy, lineHeight: 19, fontSize: 13 }}>{lang==='es'?q.e_es:q.e_en}</Text></View>}
                </View>
              );
            })}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  h1: { fontSize: 24, fontWeight: '900', color: C.navy, letterSpacing: -0.5 },
  sub: { color: C.textMuted, marginTop: 2, marginBottom: 14 },
  empty: { color: C.navy, fontWeight: '800', fontSize: 16, marginTop: 14, textAlign: 'center' },
  card: { backgroundColor: '#fff', borderRadius: R.md, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: '#fca5a5', ...SH.card },
  catBadge: { borderRadius: R.pill, paddingHorizontal: 8, paddingVertical: 2 },
  qText: { fontWeight: '700', color: C.navy, fontSize: 14, lineHeight: 21, marginBottom: 10 },
  opt: { borderWidth: 2, borderRadius: R.sm, padding: 10, marginBottom: 6 },
  optText: { fontWeight: '600', fontSize: 13 },
  expl: { backgroundColor: C.primaryLight, borderRadius: R.sm, padding: 10, marginTop: 8 },
});
