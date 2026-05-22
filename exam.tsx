import { useState, useRef, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { useLang } from '@/src/contexts/LanguageContext';
import { useAuth } from '@/src/contexts/AuthContext';
import { ALL_QUESTIONS as QUESTIONS, CATEGORIES, Category } from '@/src/data/allQuestions';
import { PRO_QUESTIONS } from '@/src/data/proQuestions';
import QuestionVisual from '@/src/components/QuestionVisual';
import HDImage from '@/src/components/HDImage';
import { useTranslatedTexts } from '@/src/hooks/useTranslate';
import { C, R, S } from '@/src/theme';

function shuffle<T>(arr: T[]): T[] { const a=[...arr]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }

interface NormalizedQ { id: number; cat: Category; q: string; o: string[]; correct: number; e: string; locked?: boolean; }

const TranslatedQuestion = ({ q, o, e, lang, source }: any) => null; // placeholder

function QuestionCard({ q, idx, total, onAnswer, ans, t, lang }: any) {
  const cat = CATEGORIES.find((c: any) => c.id === q.cat)!;
  // Build the source texts: for pro mode source is "es" only; for normal questions we already have both es+en
  const baseLang: 'es' | 'en' = q.locked ? 'es' : (lang === 'en' ? 'en' : 'es');
  const baseTexts = baseLang === 'es'
    ? [q.q_es ?? q.q, ...(q.o_es ?? q.o), q.e_es ?? q.e]
    : [q.q_en, ...q.o_en, q.e_en];
  const needsTranslate = lang !== 'es' && lang !== 'en';
  const localeForcedEs = q.locked; // pro questions stay in Spanish regardless
  const finalSource: 'es' | 'en' = (localeForcedEs || lang === 'es' || needsTranslate) ? 'es' : 'en';
  const finalTexts = finalSource === 'es' ? [q.q_es ?? q.q, ...(q.o_es ?? q.o), q.e_es ?? q.e] : [q.q_en, ...q.o_en, q.e_en];
  const targetIsBase = (lang === 'es' && finalSource === 'es') || (lang === 'en' && finalSource === 'en') || localeForcedEs;
  const { values, loading } = useTranslatedTexts(targetIsBase ? finalTexts : finalTexts, finalSource);
  const qText = values[0]; const opts = values.slice(1, 5); const explain = values[5];
  const answered = ans !== undefined;
  return (
    <ScrollView contentContainerStyle={{ padding: S.md, paddingBottom: 30 }}>
      <View style={[s.visualBox, { backgroundColor: cat.color+'14' }]}>
        <HDImage questionId={q.id} prompt={q.q_es ?? q.q ?? ''}>
          <QuestionVisual cat={q.cat} questionId={q.id} />
        </HDImage>
        <View style={[s.catBadge, { backgroundColor: cat.color }]}>
          <Text style={s.catBadgeText}>{t(`cat_${q.cat}`)}</Text>
        </View>
      </View>
      {loading && <Text style={s.translating}>🌐 {t('loading')}</Text>}
      <Text style={s.qText}>{qText}</Text>
      {opts.map((opt: string, i: number) => {
        let bg='#fff', border=C.border, color=C.navy;
        if (answered) {
          if (i === q.correct) { bg=C.successLight; border=C.success; color='#166534'; }
          else if (i === ans) { bg=C.errorLight; border=C.error; color='#991b1b'; }
        }
        return (
          <TouchableOpacity key={i} testID={`option-${i}`} style={[s.opt, { backgroundColor: bg, borderColor: border }]} onPress={() => onAnswer(i)} disabled={answered}>
            <Text style={[s.optText, { color }]}><Text style={{ fontWeight:'900' }}>{['A','B','C','D'][i]}.</Text>  {opt}</Text>
          </TouchableOpacity>
        );
      })}
      {answered && (
        <View style={s.expl}>
          <Text style={s.explTitle}>💡 {t('explanation')}</Text>
          <Text style={s.explText}>{explain}</Text>
        </View>
      )}
    </ScrollView>
  );
}

interface Mode { type: 'normal' | 'pro' | 'themed'; cat?: Category; }

export default function Exam() {
  const { t, lang } = useLang();
  const { saveExam, user, guestQuestionsUsed, incGuestQuestions } = useAuth();
  const params = useLocalSearchParams<{ mode?: string; cat?: Category }>();
  const mode: Mode = useMemo(() => ({ type: (params.mode as any) || 'normal', cat: params.cat }), [params.mode, params.cat]);
  const [phase, setPhase] = useState<'intro'|'exam'|'result'>('intro');
  const [qs, setQs] = useState<any[]>([]);
  const [cur, setCur] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [time, setTime] = useState(30*60);
  const timer = useRef<any>(null);

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  // Re-init when params change
  useEffect(() => { setPhase('intro'); setQs([]); setCur(0); setAnswers({}); setTime(30*60); }, [params.mode, params.cat]);

  const start = () => {
    let pool: any[] = [];
    let examSize = 30; let examTime = 30*60;
    if (mode.type === 'pro') {
      pool = PRO_QUESTIONS.map(p => ({
        ...p,
        q_es: p.q, o_es: p.o, e_es: p.e,
        q_en: p.q_en ?? p.q, o_en: p.o_en ?? p.o, e_en: p.e_en ?? p.e,
        // Locked = always render in source language (ES). Unlock if EN translation provided.
        locked: !p.q_en,
      }));
      examSize = Math.min(20, pool.length); examTime = 25*60;
    } else if (mode.type === 'themed' && mode.cat) {
      pool = QUESTIONS.filter(q => q.cat === mode.cat);
      examSize = Math.min(10, pool.length); examTime = 10*60;
    } else {
      pool = QUESTIONS;
      examSize = 30; examTime = 30*60;
    }
    setQs(shuffle(pool).slice(0, examSize));
    setAnswers({}); setCur(0); setTime(examTime); setPhase('exam');
    timer.current = setInterval(() => setTime(s => { if (s<=1){ clearInterval(timer.current); finish(); return 0; } return s-1; }), 1000);
  };

  const finish = () => { if (timer.current) clearInterval(timer.current); setPhase('result'); };
  const score = qs.filter((q,i) => answers[i] === q.correct).length;
  const wrongIdx = qs.map((q,i) => answers[i] !== q.correct ? (q.id - 1) : -1).filter(x => x >= 0);
  const passThreshold = mode.type === 'pro' ? Math.ceil(qs.length * 0.9) : mode.type === 'themed' ? Math.ceil(qs.length * 0.8) : 27;
  const passed = score >= passThreshold;

  useEffect(() => {
    if (phase === 'result' && qs.length) {
      const duration = (mode.type==='pro'?25*60:mode.type==='themed'?10*60:30*60) - time;
      saveExam({ score, total: qs.length, wrong: wrongIdx, time_seconds: duration });
      // v3.9 — submit to adaptive intelligence engine for readiness tracking
      const wrongCats = qs.filter((q, i) => answers[i] !== q.correct).map(q => q.cat);
      // Build per-category breakdown so the engine can compute strong areas
      const breakdown: Record<string, { attempts: number; correct: number }> = {};
      qs.forEach((q, i) => {
        const c = q.cat as string;
        if (!breakdown[c]) breakdown[c] = { attempts: 0, correct: 0 };
        breakdown[c].attempts += 1;
        if (answers[i] === q.correct) breakdown[c].correct += 1;
      });
      const userId = user?.id || (user?.isGuest ? 'guest' : null);
      if (userId) {
        const BASE = process.env.EXPO_PUBLIC_BACKEND_URL || '';
        fetch(`${BASE}/api/stats/result`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: userId, mode: mode.type, score, total: qs.length,
            duration_sec: duration,
            wrong_question_ids: qs.filter((q,i) => answers[i] !== q.correct).map(q => q.id),
            wrong_categories: wrongCats,
            category_breakdown: breakdown,
          }),
        }).catch(() => {}); // graceful: don't block UI on network failure
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const onAnswer = async (i: number) => {
    if (answers[cur] !== undefined) return;
    if (user?.isGuest && guestQuestionsUsed >= 15) { Alert.alert(t('guest_locked'), t('guest_limit')); return; }
    setAnswers(a => ({ ...a, [cur]: i }));
    if (user?.isGuest) await incGuestQuestions();
  };

  const fmt = (sec:number) => `${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;
  const title = mode.type === 'pro' ? '🔥 PRO ' + t('exam_title') : mode.type === 'themed' && mode.cat ? `🎯 ${t(`cat_${mode.cat}`)}` : '📝 ' + t('exam_title');
  const subtitle = mode.type === 'pro' ? (lang==='es'?'20 preguntas avanzadas estilo DGT · 25 min · 90% acierto':'20 advanced DGT-style traps · 25 min · 90% to pass')
    : mode.type === 'themed' ? (lang==='es'?'10 preguntas del tema · 10 min · 80% acierto':'10 themed questions · 10 min · 80% to pass')
    : t('exam_subtitle');

  if (phase === 'intro') return (
    <SafeAreaView style={{ flex:1, backgroundColor: C.surface }}>
      <ScrollView contentContainerStyle={s.intro}>
        <Text style={{ fontSize: 60 }}>{mode.type==='pro'?'🔥':mode.type==='themed'?'🎯':'📝'}</Text>
        <Text style={s.h1}>{title}</Text>
        <Text style={s.subt}>{subtitle}</Text>
        {mode.type==='pro' && <Text style={s.proWarning}>⚠️ {lang==='es'?'Preguntas en español (igual que el examen oficial DGT). Tu idioma de la app no se aplica aquí.':'Questions in Spanish (just like the real DGT exam). App language does not apply here.'}</Text>}
        {user?.isGuest && <Text style={s.guestNote}>⓵ {15-guestQuestionsUsed} {t('questions_left')}</Text>}
        <TouchableOpacity testID="start-exam-btn" style={[s.startBtn, mode.type==='pro' && { backgroundColor:'#dc2626', borderBottomColor:'#991b1b' }]} onPress={start}>
          <Text style={s.startBtnText}>🚀 {t('start_exam')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );

  if (phase === 'result') return (
    <SafeAreaView style={{ flex:1, backgroundColor: C.surface }}>
      <ScrollView contentContainerStyle={s.intro}>
        <Text style={{ fontSize: 60 }}>{passed?'🎉':'😔'}</Text>
        <Text style={[s.h1, { color: passed?C.success:C.error }]}>{passed?t('passed'):t('failed')}</Text>
        <Text style={s.scoreText}>{score}/{qs.length}</Text>
        <Text style={s.subt}>{score} {t('correct_answers')}</Text>
        <Text style={{ color: C.success, marginTop: 4, marginBottom: 22 }}>✅ {t('saved_result')}</Text>
        <TouchableOpacity testID="try-again-btn" style={s.startBtn} onPress={start}><Text style={s.startBtnText}>{t('try_again')}</Text></TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );

  const q = qs[cur];
  return (
    <SafeAreaView style={{ flex:1, backgroundColor: C.surface }}>
      <View style={s.topBar}>
        <Text style={s.qCount}>{t('question')} {cur+1}/{qs.length}</Text>
        <View style={[s.timer, { backgroundColor: time<120?C.errorLight:C.primaryLight }]}>
          <Text style={[s.timerText, { color: time<120?C.error:C.primary }]}>⏱ {fmt(time)}</Text>
        </View>
      </View>
      <View style={s.progressBar}><View style={[s.progressFill, { width: `${((cur+1)/qs.length)*100}%`, backgroundColor: mode.type==='pro'?'#dc2626':C.primary }]} /></View>
      <QuestionCard q={q} idx={cur} total={qs.length} onAnswer={onAnswer} ans={answers[cur]} t={t} lang={lang} />
      <View style={{ flexDirection: 'row', gap: 8, padding: S.md }}>
        {cur > 0 && <TouchableOpacity testID="prev-btn" style={[s.navBtn, { backgroundColor: '#fff', borderWidth: 1, borderColor: C.border }]} onPress={() => setCur(c => c-1)}><Text style={{ color: C.navy, fontWeight: '700' }}>← {t('prev')}</Text></TouchableOpacity>}
        {cur < qs.length-1
          ? <TouchableOpacity testID="next-btn" style={[s.navBtn, { backgroundColor: C.primary, flex: 2 }]} onPress={() => setCur(c => c+1)}><Text style={{ color: '#fff', fontWeight: '800' }}>{t('next')} →</Text></TouchableOpacity>
          : <TouchableOpacity testID="finish-btn" style={[s.navBtn, { backgroundColor: C.success, flex: 2 }]} onPress={finish}><Text style={{ color: '#fff', fontWeight: '800' }}>✅ {t('finish')}</Text></TouchableOpacity>}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  intro: { flexGrow:1, alignItems:'center', justifyContent:'center', padding: S.lg },
  h1: { fontSize: 24, fontWeight: '900', color: C.navy, marginTop: 12, marginBottom: 6, textAlign:'center' },
  subt: { color: C.textMuted, textAlign: 'center', lineHeight: 22, marginBottom: 18 },
  proWarning: { color: C.warning, fontSize: 13, marginBottom: 14, backgroundColor: '#fef3c7', padding: 12, borderRadius: R.md, textAlign: 'center' },
  guestNote: { color: C.warning, fontSize: 13, marginBottom: 12 },
  startBtn: { backgroundColor: C.primary, borderRadius: R.md, paddingHorizontal: 36, paddingVertical: 16, borderBottomWidth: 4, borderBottomColor: C.primaryDark },
  startBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  scoreText: { fontSize: 36, fontWeight: '900', color: C.navy, marginTop: 8 },
  topBar: { padding: S.md, paddingBottom: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  qCount: { fontWeight: '700', color: C.textMuted, fontSize: 14 },
  timer: { borderRadius: R.pill, paddingHorizontal: 14, paddingVertical: 5 },
  timerText: { fontWeight: '800', fontSize: 14 },
  progressBar: { height: 5, backgroundColor: C.border, marginHorizontal: S.md, borderRadius: R.pill },
  progressFill: { height: 5, borderRadius: R.pill },
  visualBox: { borderRadius: R.lg, padding: 8, alignItems: 'center', marginBottom: 14, position: 'relative', overflow: 'hidden' },
  catBadge: { position: 'absolute', top: 12, right: 12, paddingHorizontal: 10, paddingVertical: 4, borderRadius: R.pill },
  catBadgeText: { color: '#fff', fontWeight: '800', fontSize: 11, textTransform: 'capitalize' },
  translating: { color: C.primary, fontSize: 12, marginBottom: 6, fontWeight: '700' },
  qText: { fontWeight: '800', color: C.navy, fontSize: 16, lineHeight: 23, marginBottom: 14 },
  opt: { borderWidth: 2, borderRadius: R.md, padding: 13, marginBottom: 8 },
  optText: { fontWeight: '600', fontSize: 14, lineHeight: 21 },
  expl: { backgroundColor: '#eff6ff', borderRadius: R.md, padding: 13, marginTop: 10 },
  explTitle: { color: C.primary, fontWeight: '800', marginBottom: 4, fontSize: 13 },
  explText: { color: C.navy, lineHeight: 21, fontSize: 14 },
  navBtn: { flex: 1, paddingVertical: 14, borderRadius: R.md, alignItems: 'center', borderBottomWidth: 3, borderBottomColor: 'transparent' },
});
