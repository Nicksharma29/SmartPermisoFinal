import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useLang } from '@/src/contexts/LanguageContext';
import { LESSONS } from '@/src/data/lessons';
import { ALL_QUESTIONS as QUESTIONS, CATEGORIES } from '@/src/data/allQuestions';
import { C, R, S, SH } from '@/src/theme';

export default function Lessons() {
  const router = useRouter(); const { t } = useLang();

  return (
    <SafeAreaView style={{ flex:1, backgroundColor: C.surface }}>
      <ScrollView contentContainerStyle={{ padding: S.md, paddingBottom: 30 }}>
        <Text style={s.h1}>📚 {t('lessons_title')}</Text>
        <Text style={s.sub}>{t('lessons_subtitle')}</Text>

        {/* PRO mode card */}
        <TouchableOpacity testID="pro-exam-card" style={s.proCard} onPress={() => router.push('/(tabs)/exam?mode=pro' as any)}>
          <View style={{ flex: 1 }}>
            <Text style={s.proTitle}>🔥 PRO</Text>
            <Text style={s.proSub}>{t('pro_subtitle')}</Text>
          </View>
          <Text style={s.chevWhite}>›</Text>
        </TouchableOpacity>

        {/* Full DGT exam card */}
        <TouchableOpacity testID="full-exam-card" style={s.fullExamCard} onPress={() => router.push('/(tabs)/exam' as any)}>
          <View style={{ flex: 1 }}>
            <Text style={s.fullExamTitle}>📝 {t('exam_title')}</Text>
            <Text style={s.fullExamSub}>{t('exam_subtitle')}</Text>
          </View>
          <Text style={s.chevWhite}>›</Text>
        </TouchableOpacity>

        {/* Lessons + themed test per category */}
        <Text style={s.section}>📖 {t('lessons_title')}</Text>
        {LESSONS.map(l => {
          const cat = CATEGORIES.find(c => c.id === l.cat)!;
          const themedCount = QUESTIONS.filter(q => q.cat === l.cat).length;
          return (
            <View key={l.id} style={s.row}>
              <TouchableOpacity testID={`lesson-card-${l.cat}`} style={s.card} onPress={() => router.push(`/lesson/${l.id}` as any)} activeOpacity={0.8}>
                <View style={[s.iconBox, { backgroundColor: cat.color+'18' }]}><Text style={{ fontSize: 24 }}>{l.emoji}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={s.title}>{t(`cat_${l.cat}` as any)}</Text>
                  <Text style={s.dur}>⏱ {l.duration} {t('duration')} · {themedCount} {t('questions').toLowerCase()}</Text>
                </View>
                <Text style={s.chev}>›</Text>
              </TouchableOpacity>
              {themedCount > 0 && (
                <TouchableOpacity testID={`themed-${l.cat}`} style={[s.themedBtn, { backgroundColor: cat.color }]} onPress={() => router.push(`/(tabs)/exam?mode=themed&cat=${l.cat}` as any)}>
                  <Text style={s.themedBtnText}>🎯 Test</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  h1: { fontSize: 26, fontWeight: '900', color: C.navy, letterSpacing: -0.5 },
  sub: { color: C.textMuted, marginBottom: 16, marginTop: 2, fontSize: 14 },
  proCard: { backgroundColor: '#dc2626', borderRadius: R.md, padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 10, borderBottomWidth: 4, borderBottomColor: '#991b1b' },
  proTitle: { color: '#fff', fontWeight: '900', fontSize: 18 },
  proSub: { color: '#fee2e2', fontSize: 12, marginTop: 2 },
  fullExamCard: { backgroundColor: C.primary, borderRadius: R.md, padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 18, borderBottomWidth: 4, borderBottomColor: C.primaryDark },
  fullExamTitle: { color: '#fff', fontWeight: '900', fontSize: 16 },
  fullExamSub: { color: '#bfdbfe', fontSize: 12, marginTop: 2 },
  chevWhite: { color: '#fff', fontSize: 28, fontWeight: '900' },
  section: { fontWeight: '900', color: C.navy, fontSize: 14, marginBottom: 10, marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'stretch', gap: 8, marginBottom: 10 },
  card: { flex: 1, backgroundColor: '#fff', borderRadius: R.md, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12, ...SH.card },
  iconBox: { width: 46, height: 46, borderRadius: R.md, alignItems: 'center', justifyContent: 'center' },
  title: { fontWeight: '800', color: C.navy, fontSize: 14 },
  dur: { color: C.textMuted, fontSize: 11, marginTop: 3 },
  chev: { color: C.textLight, fontSize: 22 },
  themedBtn: { borderRadius: R.md, paddingHorizontal: 12, justifyContent: 'center', alignItems: 'center', borderBottomWidth: 3, borderBottomColor: '#0009' },
  themedBtnText: { color: '#fff', fontWeight: '900', fontSize: 12 },
});
