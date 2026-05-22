import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LESSONS } from '@/src/data/lessons';
import { ALL_QUESTIONS as QUESTIONS, CATEGORIES, CATEGORY_VIDEOS } from '@/src/data/allQuestions';
import { useLang } from '@/src/contexts/LanguageContext';
import QuestionVisual from '@/src/components/QuestionVisual';
import { useTranslatedTexts } from '@/src/hooks/useTranslate';
import { useState, useMemo, useEffect } from 'react';
import { storage } from '@/src/utils/storage';
import { C, R, S, SH } from '@/src/theme';

export default function LessonDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter(); const { t, lang } = useLang();
  const lesson = LESSONS.find(l => l.id === Number(id));
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [shownIds, setShownIds] = useState<number[]>([]);

  // Load previously shown question IDs for this lesson (anti-repetition)
  useEffect(() => {
    (async () => {
      if (!lesson) return;
      const raw = await storage.getItem(`sp_lesson_${lesson.id}_shown`, '[]') as string;
      try { setShownIds(JSON.parse(raw)); } catch { setShownIds([]); }
    })();
  }, [lesson?.id]);

  // SMART RANDOMIZATION: pick a question from the lesson's category, avoiding recently-shown.
  // Falls back to lesson.quiz_id if all questions exhausted.
  const q = useMemo(() => {
    if (!lesson) return undefined;
    const pool = QUESTIONS.filter(x => x.cat === lesson.cat);
    const fresh = pool.filter(x => !shownIds.includes(x.id));
    const candidates = fresh.length > 0 ? fresh : pool;
    if (candidates.length === 0) return QUESTIONS.find(x => x.id === lesson.quiz_id);
    return candidates[Math.floor(Math.random() * candidates.length)];
    // Re-shuffle whenever shownIds changes or lesson changes
  }, [lesson?.id, shownIds]);

  // Persist that this question was shown
  useEffect(() => {
    if (!lesson || !q) return;
    const next = [...shownIds.filter(i => i !== q.id), q.id].slice(-20); // keep last 20
    if (JSON.stringify(next) === JSON.stringify(shownIds)) return;
    storage.setItem(`sp_lesson_${lesson.id}_shown`, JSON.stringify(next));
    // No setShownIds — we don't want a re-shuffle on the same screen view
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q?.id]);

  const baseBody = lesson ? (lang==='en' ? lesson.body_en : lesson.body_es) : '';
  const baseSrc: 'es'|'en' = lang==='en' ? 'en' : 'es';
  const { values: bodyT } = useTranslatedTexts(lesson ? [baseBody] : [], baseSrc);
  if (!lesson) return <SafeAreaView><Text style={{ padding: 30 }}>{t('error')}</Text></SafeAreaView>;
  const cat = CATEGORIES.find(c => c.id === lesson.cat)!;
  const video = CATEGORY_VIDEOS[lesson.cat];
  // Translate quiz question + options + explanation
  const qTexts = q ? (lang==='en' ? [q.q_en, ...q.o_en, q.e_en] : [q.q_es, ...q.o_es, q.e_es]) : [];
  const { values: qT } = useTranslatedTexts(qTexts, baseSrc);
  const qText = qT[0]; const opts = qT.slice(1,5); const explain = qT[5];

  return (
    <SafeAreaView style={{ flex:1, backgroundColor: C.surface }}>
      <ScrollView contentContainerStyle={{ padding: S.md, paddingBottom: 30 }}>
        <TouchableOpacity testID="back-btn" onPress={() => router.back()} style={{ marginBottom: 12 }}><Text style={{ color: C.primary, fontWeight: '700' }}>{t('back')}</Text></TouchableOpacity>
        <View style={[s.hero, { backgroundColor: cat.color+'18' }]}>
          <QuestionVisual cat={lesson.cat} questionId={q?.id} />
          <Text style={s.h1}>{t(`cat_${lesson.cat}` as any)}</Text>
          <Text style={s.dur}>⏱ {lesson.duration} {t('duration')}</Text>
        </View>
        <View style={s.card}>
          <Text style={s.body}>{bodyT[0] || baseBody}</Text>
        </View>
        {video && (
          <TouchableOpacity testID="video-btn" style={s.videoBtn} onPress={() => router.push(`/video?url=${encodeURIComponent(video)}&title=${encodeURIComponent(t(`cat_${lesson.cat}` as any))}&cat=${lesson.cat}` as any)}>
            <Text style={{ color: '#fff', fontWeight: '800', fontSize: 14 }}>{t('play_video')}</Text>
          </TouchableOpacity>
        )}
        {q && (
          <View style={s.card}>
            <Text style={s.quizTitle}>🧠 {t('mini_quiz')}</Text>
            <Text style={s.qText}>{qText}</Text>
            {opts.map((opt, i) => {
              let bg = '#fff', border = C.border, color = C.navy;
              if (pickedOpt !== null) {
                if (i === q.correct) { bg = C.successLight; border = C.success; color = '#166534'; }
                else if (i === pickedOpt) { bg = C.errorLight; border = C.error; color = '#991b1b'; }
              }
              return (
                <TouchableOpacity key={i} testID={`quiz-opt-${i}`} style={[s.opt, { backgroundColor: bg, borderColor: border }]} disabled={pickedOpt !== null} onPress={() => setPickedOpt(i)}>
                  <Text style={[s.optText, { color }]}><Text style={{ fontWeight: '900' }}>{['A','B','C','D'][i]}.</Text> {opt}</Text>
                </TouchableOpacity>
              );
            })}
            {pickedOpt !== null && <View style={s.expl}><Text style={{ color: C.primary, fontWeight: '800', marginBottom: 4 }}>💡 {t('explanation')}</Text><Text style={{ color: C.navy, lineHeight: 21 }}>{explain}</Text></View>}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  hero: { borderRadius: R.lg, padding: S.lg, alignItems: 'center', marginBottom: 14 },
  h1: { fontSize: 22, fontWeight: '900', color: C.navy, marginTop: 8, textTransform: 'capitalize' },
  dur: { color: C.textMuted, marginTop: 4, fontSize: 13 },
  card: { backgroundColor: '#fff', borderRadius: R.md, padding: S.md, marginBottom: 14, ...SH.card },
  body: { color: C.navy, lineHeight: 24, fontSize: 14 },
  videoBtn: { backgroundColor: C.error, padding: 14, borderRadius: R.md, alignItems: 'center', marginBottom: 14, borderBottomWidth: 3, borderBottomColor: '#991b1b' },
  quizTitle: { fontWeight: '900', color: C.navy, fontSize: 15, marginBottom: 10 },
  qText: { fontWeight: '700', color: C.navy, fontSize: 15, lineHeight: 22, marginBottom: 12 },
  opt: { borderWidth: 2, borderRadius: R.md, padding: 12, marginBottom: 8 },
  optText: { fontWeight: '600', fontSize: 14 },
  expl: { backgroundColor: C.primaryLight, borderRadius: R.md, padding: 12, marginTop: 10 },
});
