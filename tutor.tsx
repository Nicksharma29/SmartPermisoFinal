import { useState, useRef, useEffect, useMemo } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLang } from '@/src/contexts/LanguageContext';
import { useAuth } from '@/src/contexts/AuthContext';
import { ALL_QUESTIONS, CATEGORIES, Category } from '@/src/data/allQuestions';
import { C, R, S, SH } from '@/src/theme';

const BASE = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface Msg { role:'user'|'assistant'; content:string; }

export default function Tutor() {
  const { t, lang } = useLang();
  const { history } = useAuth();
  const sessionId = useRef(Math.random().toString(36).slice(2)).current;
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  // Analyze weak areas from exam history
  const weakAreas: { cat: Category; count: number }[] = useMemo(() => {
    const counts: Record<string, number> = {};
    history.forEach(h => h.wrong.forEach(qi => {
      const c = ALL_QUESTIONS[qi]?.cat;
      if (c) counts[c] = (counts[c] || 0) + 1;
    }));
    return (Object.entries(counts) as [Category, number][])
      .sort((a,b) => b[1] - a[1])
      .slice(0, 3)
      .map(([cat, count]) => ({ cat, count }));
  }, [history]);

  // Proactive opening message — analyzes user's mistakes and recommends lessons
  useEffect(() => {
    const greetings: Record<string, (areas: string) => string> = {
      es: (areas) => areas
        ? `👋 ¡Hola! He analizado tus exámenes. Tus 3 áreas más flojas son: ${areas}.\n\nTe recomiendo empezar por ahí. ¿Por dónde quieres que empecemos? 🎯`
        : '👋 ¡Hola! Soy tu tutor de Permiso B. Pregúntame cualquier duda sobre el examen DGT.',
      en: (areas) => areas
        ? `👋 Hi! I analysed your exams. Your 3 weakest areas are: ${areas}.\n\nLet's start there. Where do you want to begin? 🎯`
        : '👋 Hi! I\'m your Permiso B tutor. Ask me anything about the DGT exam.',
      pa: (areas) => areas
        ? `👋 ਹੈਲੋ! ਮੈਂ ਤੁਹਾਡੇ ਟੈਸਟ ਵੇਖੇ ਹਨ। ਤੁਹਾਡੇ ਕਮਜ਼ੋਰ ਖੇਤਰ: ${areas}.\n\nਸ਼ੁਰੂ ਕਰੀਏ! 🎯`
        : '👋 ਹੈਲੋ! ਮੈਂ ਤੁਹਾਡਾ Permiso B ਟਿਊਟਰ ਹਾਂ।',
      ur: (areas) => areas
        ? `👋 ہیلو! میں نے آپ کے ٹیسٹ دیکھے۔ آپ کے کمزور علاقے: ${areas}۔\n\nشروع کرتے ہیں! 🎯`
        : '👋 ہیلو! میں آپ کا Permiso B ٹیوٹر ہوں۔',
      ar: (areas) => areas
        ? `👋 مرحبا! حللت اختباراتك. أضعف مجالاتك: ${areas}.\n\nلنبدأ من هناك! 🎯`
        : '👋 مرحبا! أنا معلم اختبار Permiso B الخاص بك.',
    };
    const areasText = weakAreas.map(w => `${CATEGORIES.find(c => c.id===w.cat)?.emoji} ${t(`cat_${w.cat}`)}`).join(', ');
    const greet = (greetings[lang] || greetings.en)(areasText);
    setMsgs([{ role: 'assistant', content: greet }]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => { setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100); }, [msgs, loading]);

  const send = async (text: string) => {
    if (!text.trim() || loading) return;
    const um: Msg = { role:'user', content: text };
    const next = [...msgs, um];
    setMsgs(next); setInput(''); setLoading(true);
    try {
      // Include weak areas as context so AI is proactive
      const weakContext = weakAreas.length > 0
        ? ` (Context: user's weak areas in DGT exam are: ${weakAreas.map(w => `${w.cat} (${w.count} errors)`).join(', ')}. Proactively suggest related lessons when relevant.)`
        : '';
      const r = await fetch(`${BASE}/api/tutor/chat`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ session_id: sessionId, message: text + weakContext, language: lang, history: next.slice(-10) }) });
      const d = await r.json();
      if (r.ok) setMsgs(m => [...m, { role:'assistant', content: d.reply }]);
      else setMsgs(m => [...m, { role:'assistant', content: '⚠️ ' + (d.detail || t('error')) }]);
    } catch { setMsgs(m => [...m, { role:'assistant', content: '⚠️ ' + t('error') }]); }
    setLoading(false);
  };

  // Smart suggestions: if user has weak areas, suggest them; otherwise generic
  const suggestions: string[] = useMemo(() => {
    if (weakAreas.length > 0) {
      const top = weakAreas[0].cat;
      const catLabel = t(`cat_${top}`);
      const m: Record<string, string[]> = {
        es: [`Enséñame ${catLabel}`, `¿Por qué fallo en ${catLabel}?`, `Dame un truco para recordar`],
        en: [`Teach me ${catLabel}`, `Why do I fail at ${catLabel}?`, `Give me a memory trick`],
        pa: [`ਮੈਨੂੰ ${catLabel} ਸਿਖਾਓ`, `ਮੈਂ ਕਿਉਂ ਫੇਲ ਹੁੰਦਾ ਹਾਂ?`, `ਯਾਦ ਰੱਖਣ ਦੀ ਟਿਪ`],
        ur: [`مجھے ${catLabel} سکھائیں`, `میں کیوں ناکام؟`, `یاد رکھنے کی ٹپ`],
        ar: [`علمني ${catLabel}`, `لماذا أفشل؟`, `أعطني حيلة للحفظ`],
      };
      return m[lang] || m.en;
    }
    const m: Record<string, string[]> = {
      es: ['¿Quién tiene prioridad en una rotonda?', '¿Velocidad máxima en autopista?', 'Explícame los tipos de señales'],
      en: ['Who has priority in a roundabout?', 'What is the motorway speed limit?', 'Explain types of signs'],
      pa: ['ਰੌਂਡਅਬਾਊਟ ਵਿੱਚ ਕਿਸ ਦੀ ਪਹਿਲ?', 'ਹਾਈਵੇ ਦੀ ਵੱਧ ਤੋਂ ਵੱਧ ਗਤੀ?', 'ਨਿਸ਼ਾਨ ਸਮਝਾਓ'],
      ur: ['روٹری میں کس کو پہلے؟', 'موٹروے کی زیادہ سے زیادہ رفتار؟', 'علامات سمجھائیں'],
      ar: ['من له الأولوية في الدوار؟', 'السرعة القصوى في الطريق السريع؟', 'اشرح أنواع العلامات'],
    };
    return m[lang] || m.en;
  }, [weakAreas, lang, t]);

  return (
    <SafeAreaView style={{ flex:1, backgroundColor: C.surface }}>
      <KeyboardAvoidingView style={{ flex:1 }} behavior={Platform.OS==='ios'?'padding':undefined} keyboardVerticalOffset={Platform.OS==='ios'?60:0}>
        <View style={{ padding: S.md, paddingBottom: 6 }}>
          <Text style={st.h1}>✨ {t('tutor_title')}</Text>
          <Text style={st.sub}>{t('tutor_subtitle')}</Text>
        </View>
        <ScrollView ref={scrollRef} contentContainerStyle={{ padding: S.md, paddingBottom: 20 }}>
          {msgs.length <= 1 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 12 }}>
              {suggestions.map((s, i) => (
                <TouchableOpacity key={i} testID={`tutor-suggestion-${i}`} style={st.chip} onPress={() => send(s)}><Text style={st.chipText}>{s}</Text></TouchableOpacity>
              ))}
            </View>
          )}
          {msgs.map((m, i) => (
            <View key={i} style={[st.bubbleWrap, { justifyContent: m.role==='user'?'flex-end':'flex-start' }]}>
              <View style={[st.bubble, m.role==='user'?st.bubbleUser:st.bubbleAi]}>
                <Text style={[st.bubbleText, { color: m.role==='user'?'#fff':C.navy }]}>{m.content}</Text>
              </View>
            </View>
          ))}
          {loading && <View style={st.bubbleWrap}><View style={[st.bubble, st.bubbleAi, { flexDirection: 'row', alignItems: 'center', gap: 8 }]}><ActivityIndicator size="small" color={C.primary} /><Text style={{ color: C.textMuted }}>{t('tutor_thinking')}</Text></View></View>}
        </ScrollView>
        <View style={st.inputBar}>
          <TextInput testID="tutor-input" style={st.input} placeholder={t('tutor_placeholder')} placeholderTextColor={C.textLight} value={input} onChangeText={setInput} onSubmitEditing={() => send(input)} returnKeyType="send" />
          <TouchableOpacity testID="tutor-send" style={st.sendBtn} onPress={() => send(input)} disabled={loading || !input.trim()}><Text style={{ color: '#fff', fontWeight: '800', fontSize: 18 }}>→</Text></TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  h1: { fontSize: 24, fontWeight: '900', color: C.navy, letterSpacing: -0.5 },
  sub: { color: C.textMuted, marginTop: 2, fontSize: 13 },
  chip: { backgroundColor: C.primaryLight, borderColor: '#bfdbfe', borderWidth: 1, borderRadius: R.pill, paddingHorizontal: 12, paddingVertical: 7 },
  chipText: { color: C.primary, fontSize: 12, fontWeight: '700' },
  bubbleWrap: { flexDirection: 'row', marginBottom: 10 },
  bubble: { maxWidth: '85%', borderRadius: R.md, padding: 12 },
  bubbleUser: { backgroundColor: C.primary, borderBottomRightRadius: 4 },
  bubbleAi: { backgroundColor: '#fff', borderBottomLeftRadius: 4, ...SH.card },
  bubbleText: { fontSize: 14, lineHeight: 21 },
  inputBar: { flexDirection: 'row', padding: 10, gap: 8, borderTopWidth: 1, borderTopColor: C.border, backgroundColor: '#fff' },
  input: { flex: 1, backgroundColor: C.surface, borderRadius: R.md, paddingHorizontal: 14, paddingVertical: 12, color: C.navy, fontSize: 14 },
  sendBtn: { backgroundColor: C.primary, width: 48, height: 48, borderRadius: R.md, alignItems: 'center', justifyContent: 'center' },
});
