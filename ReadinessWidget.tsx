// Adaptive Intelligence widget — premium, calm, motivational.
// Shows: readiness score, pass probability, trend, weak/strong areas, lessons.
// Refreshes when the screen comes into focus so the user always sees fresh data.
import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, I18nManager } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useRouter, useFocusEffect } from 'expo-router';
import { useLang } from '@/src/contexts/LanguageContext';
import { useAuth } from '@/src/contexts/AuthContext';
import { CATEGORIES } from '@/src/data/allQuestions';
import { C, R, SH } from '@/src/theme';

const BASE = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface WeakArea { cat: string; wrong: number; attempts: number; accuracy: number; lesson_id?: number | null; }
interface StrongArea { cat: string; attempts: number; accuracy: number; }
interface Recommendation { type: string; category: string; lesson_id?: number | null; reason: string; }
interface Stats {
  total_attempts: number;
  total_correct: number;
  accuracy: number;
  weak_areas: WeakArea[];
  strong_areas: StrongArea[];
  readiness_score: number;
  pass_probability: number;
  confidence_band: 'starting' | 'progressing' | 'almost' | 'ready';
  trend: 'improving' | 'stable' | 'declining';
  trend_delta: number;
  streak_days: number;
  recommendations: Recommendation[];
}

// Localized copy for every band, keeps the widget motivational not stressful.
const COPY: Record<string, any> = {
  es: {
    bands: {
      ready:       { title: '¡Listo para el examen DGT!',  sub: 'Has demostrado dominio. Confía en lo aprendido.', emoji: '🎉', color: '#16a34a' },
      almost:      { title: 'Casi a punto',                sub: 'Refuerza tus áreas débiles y estarás listo.',     emoji: '⭐', color: '#0ea5e9' },
      progressing: { title: 'Vas progresando',             sub: 'Sigue practicando — vas por buen camino.',         emoji: '🚗', color: '#f59e0b' },
      starting:    { title: 'Empezando',                   sub: 'Haz un par de exámenes para empezar a medir.',     emoji: '🌱', color: '#94a3b8' },
    },
    readiness: 'Preparación',
    passProb: 'Probabilidad de aprobar',
    accuracy: 'Aciertos',
    attempts: 'Preguntas',
    streak: 'días activos',
    weakTitle: '⚠️ Áreas a reforzar',
    strongTitle: '✅ Áreas dominadas',
    recsTitle: '💡 Recomendaciones para ti',
    trend: { improving: '📈 Estás mejorando', stable: '→ Estable', declining: '📉 Refuerza tus repasos' },
    rec: { lesson: 'Repasar lección', review: 'Revisión general necesaria', challenge: '¡Listo para PRO Hard!', exam: 'Haz un simulacro completo' },
    seeLesson: 'Ver lección',
    practiceCat: 'Practicar',
    none: 'Aún no hay datos. Realiza tu primer examen para ver tu progreso personalizado.',
  },
  en: {
    bands: {
      ready:       { title: 'DGT exam-ready!',          sub: 'You\'ve shown mastery — trust what you\'ve learned.', emoji: '🎉', color: '#16a34a' },
      almost:      { title: 'Almost there',             sub: 'Reinforce your weak areas and you\'ll be ready.',     emoji: '⭐', color: '#0ea5e9' },
      progressing: { title: 'Making good progress',     sub: 'Keep practising — you\'re on the right track.',       emoji: '🚗', color: '#f59e0b' },
      starting:    { title: 'Just getting started',     sub: 'Take a couple of exams so we can track you.',         emoji: '🌱', color: '#94a3b8' },
    },
    readiness: 'Readiness',
    passProb: 'Pass probability',
    accuracy: 'Accuracy',
    attempts: 'Questions',
    streak: 'active days',
    weakTitle: '⚠️ Areas to reinforce',
    strongTitle: '✅ Mastered areas',
    recsTitle: '💡 Recommended for you',
    trend: { improving: '📈 You\'re improving', stable: '→ Stable', declining: '📉 Refresh your reviews' },
    rec: { lesson: 'Review lesson', review: 'General review needed', challenge: 'Ready for PRO Hard!', exam: 'Take a full simulation' },
    seeLesson: 'Open lesson',
    practiceCat: 'Practise',
    none: 'No data yet. Take your first exam to see your personalised progress.',
  },
  pa: {
    bands: {
      ready:       { title: 'DGT ਇਮਤਿਹਾਨ ਲਈ ਤਿਆਰ!', sub: 'ਤੁਸੀਂ ਮੁਹਾਰਤ ਦਿਖਾਈ ਹੈ। ਆਪਣੇ ਆਪ ਤੇ ਯਕੀਨ ਰੱਖੋ।', emoji: '🎉', color: '#16a34a' },
      almost:      { title: 'ਲਗਭਗ ਤਿਆਰ',           sub: 'ਕਮਜ਼ੋਰ ਖੇਤਰਾਂ ਨੂੰ ਮਜ਼ਬੂਤ ਕਰੋ ਤਾਂ ਜੋ ਤਿਆਰੀ ਪੂਰੀ ਹੋ ਜਾਵੇ।', emoji: '⭐', color: '#0ea5e9' },
      progressing: { title: 'ਤਰੱਕੀ ਹੋ ਰਹੀ ਹੈ',      sub: 'ਅਭਿਆਸ ਜਾਰੀ ਰੱਖੋ — ਤੁਸੀਂ ਸਹੀ ਰਾਹ ਉੱਤੇ ਹੋ।',          emoji: '🚗', color: '#f59e0b' },
      starting:    { title: 'ਸ਼ੁਰੂਆਤ',                sub: 'ਕੁਝ ਟੈਸਟ ਦਿਓ ਤਾਂ ਜੋ ਅਸੀਂ ਤਰੱਕੀ ਟ੍ਰੈਕ ਕਰ ਸਕੀਏ।',     emoji: '🌱', color: '#94a3b8' },
    },
    readiness: 'ਤਿਆਰੀ',
    passProb: 'ਪਾਸ ਹੋਣ ਦੀ ਸੰਭਾਵਨਾ',
    accuracy: 'ਸਹੀ ਜਵਾਬ',
    attempts: 'ਸਵਾਲ',
    streak: 'ਕਿਰਿਆਸ਼ੀਲ ਦਿਨ',
    weakTitle: '⚠️ ਮਜ਼ਬੂਤ ਕਰਨ ਵਾਲੇ ਖੇਤਰ',
    strongTitle: '✅ ਮਾਹਰ ਖੇਤਰ',
    recsTitle: '💡 ਤੁਹਾਡੇ ਲਈ ਸੁਝਾਅ',
    trend: { improving: '📈 ਤੁਸੀਂ ਸੁਧਾਰ ਰਹੇ ਹੋ', stable: '→ ਸਥਿਰ', declining: '📉 ਆਪਣੀ ਸਮੀਖਿਆ ਤਾਜ਼ੀ ਕਰੋ' },
    rec: { lesson: 'ਪਾਠ ਦੁਹਰਾਓ', review: 'ਆਮ ਸਮੀਖਿਆ ਲੋੜੀਂਦੀ', challenge: 'PRO Hard ਲਈ ਤਿਆਰ!', exam: 'ਪੂਰਾ ਸਿਮੂਲੇਸ਼ਨ ਕਰੋ' },
    seeLesson: 'ਪਾਠ ਖੋਲ੍ਹੋ',
    practiceCat: 'ਅਭਿਆਸ',
    none: 'ਅਜੇ ਡਾਟਾ ਨਹੀਂ। ਤਰੱਕੀ ਵੇਖਣ ਲਈ ਪਹਿਲਾ ਇਮਤਿਹਾਨ ਦਿਓ।',
  },
  ur: {
    bands: {
      ready:       { title: 'DGT امتحان کے لیے تیار!', sub: 'آپ نے مہارت دکھائی ہے۔ اپنی سیکھ پر بھروسہ کریں۔',  emoji: '🎉', color: '#16a34a' },
      almost:      { title: 'تقریباً تیار',            sub: 'کمزور علاقوں کو مضبوط کریں اور آپ تیار ہو جائیں گے۔', emoji: '⭐', color: '#0ea5e9' },
      progressing: { title: 'ترقی ہو رہی ہے',          sub: 'مشق جاری رکھیں — آپ صحیح راستے پر ہیں۔',                emoji: '🚗', color: '#f59e0b' },
      starting:    { title: 'ابتدا',                   sub: 'پیش رفت ٹریک کرنے کے لیے چند امتحانات لیں۔',           emoji: '🌱', color: '#94a3b8' },
    },
    readiness: 'تیاری',
    passProb: 'پاس ہونے کا امکان',
    accuracy: 'درستی',
    attempts: 'سوالات',
    streak: 'فعال دن',
    weakTitle: '⚠️ مضبوط کرنے والے علاقے',
    strongTitle: '✅ ماہر علاقے',
    recsTitle: '💡 آپ کے لیے سفارشات',
    trend: { improving: '📈 آپ بہتر ہو رہے ہیں', stable: '→ مستحکم', declining: '📉 جائزہ تازہ کریں' },
    rec: { lesson: 'سبق دہرائیں', review: 'عمومی جائزہ', challenge: 'PRO Hard کے لیے تیار!', exam: 'مکمل سمولیشن کریں' },
    seeLesson: 'سبق کھولیں',
    practiceCat: 'مشق',
    none: 'ابھی کوئی ڈیٹا نہیں۔ ذاتی پیش رفت دیکھنے کے لیے پہلا امتحان لیں۔',
  },
  ar: {
    bands: {
      ready:       { title: 'جاهز لاختبار DGT!',     sub: 'لقد أظهرت إتقاناً — ثق بما تعلّمته.',                   emoji: '🎉', color: '#16a34a' },
      almost:      { title: 'تقريباً جاهز',          sub: 'عزّز نقاط ضعفك وستكون جاهزاً تماماً.',                  emoji: '⭐', color: '#0ea5e9' },
      progressing: { title: 'تتقدّم بشكل جيد',       sub: 'استمر في التدريب — أنت على الطريق الصحيح.',             emoji: '🚗', color: '#f59e0b' },
      starting:    { title: 'البداية',               sub: 'قم ببعض الاختبارات لقياس تقدّمك.',                       emoji: '🌱', color: '#94a3b8' },
    },
    readiness: 'الاستعداد',
    passProb: 'احتمال النجاح',
    accuracy: 'الدقة',
    attempts: 'أسئلة',
    streak: 'أيام نشاط',
    weakTitle: '⚠️ مجالات بحاجة للتعزيز',
    strongTitle: '✅ مجالات أتقنتها',
    recsTitle: '💡 توصيات لك',
    trend: { improving: '📈 أنت تتحسّن', stable: '→ مستقر', declining: '📉 جدّد مراجعتك' },
    rec: { lesson: 'راجع الدرس', review: 'مراجعة عامة', challenge: 'جاهز لـ PRO Hard!', exam: 'قم بمحاكاة كاملة' },
    seeLesson: 'افتح الدرس',
    practiceCat: 'تدرّب',
    none: 'لا توجد بيانات بعد. خذ اختبارك الأول لرؤية تقدّمك المخصّص.',
  },
};

// SVG progress ring — calm, premium look
function ProgressRing({ value, size = 88, color, label, sub }: { value: number; size?: number; color: string; label: string; sub: string }) {
  const stroke = 8;
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  const safe = Math.max(0, Math.min(100, value));
  const offset = circ - (safe / 100) * circ;
  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size}>
          <Circle cx={cx} cy={cy} r={r} stroke="#e2e8f0" strokeWidth={stroke} fill="none" />
          <Circle
            cx={cx} cy={cy} r={r}
            stroke={color} strokeWidth={stroke} fill="none"
            strokeLinecap="round"
            strokeDasharray={`${circ} ${circ}`}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${cx} ${cy})`}
          />
        </Svg>
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
          <Text style={{ fontSize: 22, fontWeight: '900', color, lineHeight: 24 }}>{Math.round(safe)}</Text>
          <Text style={{ fontSize: 9, fontWeight: '800', color: C.textMuted, marginTop: -1 }}>%</Text>
        </View>
      </View>
      <Text style={{ fontSize: 11, fontWeight: '800', color: C.navy, marginTop: 6, textAlign: 'center' }}>{label}</Text>
      <Text style={{ fontSize: 10, color: C.textMuted, textAlign: 'center', maxWidth: size + 14 }} numberOfLines={1}>{sub}</Text>
    </View>
  );
}

export default function ReadinessWidget() {
  const router = useRouter();
  const { lang, isRTL, t } = useLang();
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  const userId = user?.id || (user?.isGuest ? 'guest' : null);

  const load = useCallback(async () => {
    if (!userId) { setLoading(false); return; }
    try {
      const r = await fetch(`${BASE}/api/stats/me?user_id=${encodeURIComponent(userId)}`);
      if (r.ok) setStats(await r.json());
    } catch {}
    finally { setLoading(false); }
  }, [userId]);

  // Refresh whenever the screen is focused (so widget updates after each exam)
  useFocusEffect(useCallback(() => { setLoading(true); load(); }, [load]));

  const copy = COPY[lang] || COPY.en;
  const writingDirection: 'rtl' | 'ltr' = isRTL ? 'rtl' : 'ltr';
  const rowDir = isRTL ? 'row-reverse' : 'row';

  if (loading) {
    return (
      <View style={s.card}>
        <View style={{ alignItems: 'center', paddingVertical: 18 }}>
          <ActivityIndicator color={C.primary} />
        </View>
      </View>
    );
  }

  // Empty state — calm onboarding nudge, no pressure
  if (!stats || stats.total_attempts === 0) {
    const b = copy.bands.starting;
    return (
      <View style={[s.card, { borderTopWidth: 4, borderTopColor: b.color }]}>
        <View style={{ flexDirection: rowDir, alignItems: 'center', gap: 12 }}>
          <Text style={{ fontSize: 38 }}>{b.emoji}</Text>
          <View style={{ flex: 1 }}>
            <Text style={[s.title, { writingDirection }]}>{b.title}</Text>
            <Text style={[s.subtitle, { writingDirection }]}>{copy.none}</Text>
          </View>
        </View>
        <TouchableOpacity
          testID="readiness-cta-empty"
          style={[s.ctaBtn, { backgroundColor: C.primary, marginTop: 12 }]}
          onPress={() => router.push('/(tabs)/exam' as any)}
        >
          <Text style={s.ctaBtnText}>🚀 {lang === 'es' ? 'Comenzar' : lang === 'en' ? 'Get started' : lang === 'pa' ? 'ਸ਼ੁਰੂ ਕਰੋ' : lang === 'ur' ? 'شروع کریں' : 'ابدأ'}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const band = copy.bands[stats.confidence_band] || copy.bands.starting;
  const trendCopy = copy.trend[stats.trend] || copy.trend.stable;
  const trendColor = stats.trend === 'improving' ? '#16a34a' : stats.trend === 'declining' ? '#dc2626' : C.textMuted;

  return (
    <View style={[s.card, { borderTopWidth: 4, borderTopColor: band.color }]} testID="readiness-widget">
      {/* Hero band — large, calm, motivational */}
      <View style={{ flexDirection: rowDir, alignItems: 'center', gap: 12 }}>
        <Text style={{ fontSize: 36 }}>{band.emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={[s.title, { writingDirection }]} numberOfLines={2}>{band.title}</Text>
          <Text style={[s.subtitle, { writingDirection }]} numberOfLines={3}>{band.sub}</Text>
        </View>
      </View>

      {/* Two rings: readiness + pass probability */}
      <View style={[s.ringsRow, { flexDirection: rowDir }]}>
        <ProgressRing
          value={stats.readiness_score}
          color={band.color}
          label={copy.readiness}
          sub={`${stats.readiness_score}/100`}
        />
        <ProgressRing
          value={stats.pass_probability}
          color={stats.pass_probability >= 75 ? '#16a34a' : stats.pass_probability >= 50 ? '#0ea5e9' : '#f59e0b'}
          label={copy.passProb}
          sub={`${stats.pass_probability}%`}
        />
      </View>

      {/* Quick metrics row */}
      <View style={[s.metricsRow, { flexDirection: rowDir }]}>
        <View style={s.metric}>
          <Text style={[s.metricVal, { color: C.navy }]}>{stats.total_attempts}</Text>
          <Text style={s.metricLabel} numberOfLines={1}>{copy.attempts}</Text>
        </View>
        <View style={s.metricDivider} />
        <View style={s.metric}>
          <Text style={[s.metricVal, { color: '#16a34a' }]}>{stats.accuracy}%</Text>
          <Text style={s.metricLabel} numberOfLines={1}>{copy.accuracy}</Text>
        </View>
        <View style={s.metricDivider} />
        <View style={s.metric}>
          <Text style={[s.metricVal, { color: trendColor }]} numberOfLines={1}>
            {stats.trend === 'improving' ? '↑' : stats.trend === 'declining' ? '↓' : '→'}
            {Math.abs(stats.trend_delta) > 0 ? ` ${Math.abs(stats.trend_delta)}%` : ''}
          </Text>
          <Text style={s.metricLabel} numberOfLines={1}>{trendCopy.replace(/^[📈📉→]\s?/, '')}</Text>
        </View>
        {stats.streak_days > 0 && (
          <>
            <View style={s.metricDivider} />
            <View style={s.metric}>
              <Text style={[s.metricVal, { color: '#dc2626' }]}>🔥 {stats.streak_days}</Text>
              <Text style={s.metricLabel} numberOfLines={1}>{copy.streak}</Text>
            </View>
          </>
        )}
      </View>

      {/* Strong areas — green, motivational */}
      {stats.strong_areas.length > 0 && (
        <View style={{ marginTop: 14 }}>
          <Text style={[s.sectionLabel, { writingDirection }]}>{copy.strongTitle}</Text>
          <View style={[s.chipRow, { flexDirection: rowDir }]}>
            {stats.strong_areas.map((sa, i) => {
              const cat = CATEGORIES.find(c => c.id === sa.cat);
              return (
                <View key={`s-${i}`} style={[s.chipStrong]}>
                  <Text style={s.chipStrongText} numberOfLines={1}>
                    {cat?.emoji || '✅'} {t(`cat_${sa.cat}` as any)} · {sa.accuracy}%
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      )}

      {/* Weak areas — orange, action-oriented (taps go to themed practice) */}
      {stats.weak_areas.length > 0 && (
        <View style={{ marginTop: 14 }}>
          <Text style={[s.sectionLabel, { writingDirection }]}>{copy.weakTitle}</Text>
          <View style={[s.chipRow, { flexDirection: rowDir }]}>
            {stats.weak_areas.map((w, i) => {
              const cat = CATEGORIES.find(c => c.id === w.cat);
              const color = cat?.color || '#f59e0b';
              return (
                <TouchableOpacity
                  key={`w-${i}`}
                  testID={`readiness-weak-${w.cat}`}
                  style={[s.chipWeak, { borderColor: color }]}
                  onPress={() => router.push(`/(tabs)/exam?mode=themed&cat=${w.cat}` as any)}
                >
                  <Text style={[s.chipWeakText, { color }]} numberOfLines={1}>
                    {cat?.emoji || '⚠️'} {t(`cat_${w.cat}` as any)} · {w.wrong} ✕
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {/* Personalized recommendations — single CTA per item */}
      {stats.recommendations.length > 0 && (
        <View style={{ marginTop: 14 }}>
          <Text style={[s.sectionLabel, { writingDirection }]}>{copy.recsTitle}</Text>
          {stats.recommendations.slice(0, 3).map((r, i) => {
            const verb = copy.rec[r.type] || copy.rec.lesson;
            const catLabel = r.category && r.category !== 'all' && r.category !== 'pro'
              ? t(`cat_${r.category}` as any)
              : '';
            const onPress = () => {
              if (r.type === 'lesson' && r.lesson_id) router.push(`/lesson/${r.lesson_id}` as any);
              else if (r.type === 'lesson' && r.category) router.push(`/(tabs)/exam?mode=themed&cat=${r.category}` as any);
              else if (r.type === 'challenge') router.push('/(tabs)/exam?mode=pro' as any);
              else if (r.type === 'review' || r.type === 'exam') router.push('/(tabs)/exam' as any);
              else router.push('/(tabs)/lessons' as any);
            };
            return (
              <TouchableOpacity key={`r-${i}`} testID={`readiness-rec-${i}`} style={s.recItem} onPress={onPress}>
                <View style={{ flex: 1, flexDirection: rowDir, alignItems: 'center', gap: 8 }}>
                  <Text style={[s.recText, { writingDirection }]} numberOfLines={2}>
                    {verb}{catLabel ? `: ${catLabel}` : ''}
                  </Text>
                </View>
                <Text style={[s.recArrow, { transform: [{ scaleX: isRTL ? -1 : 1 }] }]}>›</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: R.lg, padding: 16, marginBottom: 14, ...SH.card },
  title: { fontSize: 17, fontWeight: '900', color: C.navy, lineHeight: 22 },
  subtitle: { color: C.textMuted, fontSize: 12.5, marginTop: 3, lineHeight: 18 },
  ringsRow: { marginTop: 16, paddingVertical: 4, justifyContent: 'space-around', alignItems: 'flex-start' },
  metricsRow: { marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#f1f5f9', alignItems: 'center' },
  metric: { flex: 1, alignItems: 'center', paddingHorizontal: 4 },
  metricDivider: { width: 1, height: 26, backgroundColor: '#e2e8f0' },
  metricVal: { fontSize: 16, fontWeight: '900' },
  metricLabel: { fontSize: 9.5, color: C.textMuted, fontWeight: '700', marginTop: 3, textAlign: 'center' },
  sectionLabel: { fontSize: 12, fontWeight: '800', color: C.textMuted, marginBottom: 8, letterSpacing: 0.3 },
  chipRow: { flexWrap: 'wrap', gap: 6 },
  chipStrong: { backgroundColor: '#dcfce7', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: '#86efac' },
  chipStrongText: { color: '#166534', fontSize: 11.5, fontWeight: '800' },
  chipWeak: { borderWidth: 1.5, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5, backgroundColor: '#fff' },
  chipWeakText: { fontSize: 11.5, fontWeight: '800' },
  recItem: { backgroundColor: '#f8fafc', borderRadius: R.md, padding: 12, marginBottom: 6, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  recText: { fontSize: 13, color: C.navy, fontWeight: '700', flex: 1 },
  recArrow: { fontSize: 22, color: C.textMuted, fontWeight: '900', marginLeft: 6 },
  ctaBtn: { borderRadius: R.md, paddingVertical: 12, alignItems: 'center' },
  ctaBtnText: { color: '#fff', fontWeight: '800', fontSize: 14 },
});
