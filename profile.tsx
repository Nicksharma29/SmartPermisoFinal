import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useAuth } from '@/src/contexts/AuthContext';
import { useLang } from '@/src/contexts/LanguageContext';
import { LANG_LABELS, Lang } from '@/src/data/i18n';
import { subscribeProgress, preTranslateAll } from '@/src/hooks/preTranslate';
import ReadinessWidget from '@/src/components/ReadinessWidget';
import { C, R, S, SH } from '@/src/theme';

export default function Profile() {
  const router = useRouter();
  const { user, token, history, logout, clearHistory } = useAuth();
  const { t, lang, setLang } = useLang();
  const [prog, setProg] = useState<{ current: number; total: number; done: boolean } | null>(null);
  const [showPw, setShowPw] = useState(false);
  const [newPw, setNewPw] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  useEffect(() => subscribeProgress(p => { if (p.lang === lang) setProg(p); }), [lang]);
  useEffect(() => { setProg(null); }, [lang]);
  const avg = history.length ? Math.round(history.reduce((a,h) => a + h.score/h.total*100, 0)/history.length) : 0;
  const best = history.length ? Math.max(...history.map(h => h.score)) : 0;
  const total = history[0]?.total ?? 30;
  const fmtDate = (d: string) => new Date(d).toLocaleDateString(lang==='es'?'es-ES':'en-GB', { day:'numeric', month:'short' });

  const onLogout = async () => { await logout(); router.replace('/auth'); };
  const onClear = () => Alert.alert('', t('delete_data')+'?', [{ text: t('cancel') }, { text: t('ok'), onPress: clearHistory }]);

  const setPasswordLabel: Record<string,string> = {
    es: 'Crear contraseña (opcional)', en: 'Set a password (optional)',
    pa: 'ਪਾਸਵਰਡ ਸੈੱਟ ਕਰੋ (ਚੋਣਵਾਂ)', ur: 'پاس ورڈ سیٹ کریں (اختیاری)', ar: 'تعيين كلمة المرور (اختياري)',
  };
  const savePw = async () => {
    setPwMsg('');
    if (newPw.length < 6) { setPwMsg('Min 6 chars'); return; }
    try {
      const BASE = process.env.EXPO_PUBLIC_BACKEND_URL || '';
      const r = await fetch(`${BASE}/api/auth/set-password`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ password: newPw }) });
      if (!r.ok) { setPwMsg('Error'); return; }
      setPwMsg('✓');
      setNewPw('');
      setTimeout(() => { setShowPw(false); setPwMsg(''); }, 1500);
    } catch { setPwMsg('Network error'); }
  };

  return (
    <SafeAreaView style={{ flex:1, backgroundColor: C.surface }}>
      <ScrollView contentContainerStyle={{ padding: S.md, paddingBottom: 30 }}>
        <View style={st.head}>
          <View style={st.avatar}><Text style={{ color: '#fff', fontWeight: '900', fontSize: 26 }}>{user?.name?.[0]?.toUpperCase() || '👤'}</Text></View>
          <Text style={st.name}>{user?.name}</Text>
          <Text style={st.email}>{user?.email}{user?.isGuest ? ` · ${t('guest_mode')}` : ''}</Text>
        </View>

        {/* Adaptive intelligence — exam-readiness, weak areas, recommendations */}
        <ReadinessWidget />

        <View style={st.card}>
          <Text style={st.title}>📊 {t('stats')}</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {[[`${history.length}`, t('tests_taken')],[`${avg}%`, t('avg_accuracy')],[`${best}/${total}`, t('best_score')]].map(([v,l]) => (
              <View key={l} style={st.statBox}><Text style={st.statV}>{v}</Text><Text style={st.statL}>{l}</Text></View>
            ))}
          </View>
        </View>
        <View style={st.card}>
          <Text style={st.title}>🌐 {t('language')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {(Object.keys(LANG_LABELS) as Lang[]).map(l => (
              <TouchableOpacity key={l} testID={`profile-lang-${l}`} style={[st.langChip, lang===l && st.langChipActive]} onPress={() => setLang(l)}>
                <Text style={[st.langChipText, lang===l && { color: '#fff' }]}>{LANG_LABELS[l].flag} {LANG_LABELS[l].native}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {(lang !== 'es' && lang !== 'en') && prog && (
            <View style={{ marginTop: 12 }}>
              {prog.done ? (
                <Text style={{ color: C.success, fontSize: 12, fontWeight: '700' }}>✅ {t('language')}: 100%</Text>
              ) : (
                <>
                  <Text style={{ color: C.primary, fontSize: 12, fontWeight: '700', marginBottom: 4 }}>🌐 {Math.round((prog.current/Math.max(prog.total,1))*100)}% · {prog.current}/{prog.total}</Text>
                  <View style={{ height: 6, backgroundColor: C.borderLight, borderRadius: 99 }}>
                    <View style={{ height: 6, backgroundColor: C.primary, borderRadius: 99, width: `${(prog.current/Math.max(prog.total,1))*100}%` }} />
                  </View>
                </>
              )}
            </View>
          )}
          {(lang !== 'es' && lang !== 'en') && (
            <TouchableOpacity testID="retranslate-btn" style={[st.actionBtn, { marginTop: 10 }]} onPress={() => preTranslateAll(lang)}>
              <Text style={{ color: C.primary, fontWeight: '700', fontSize: 13 }}>🔄 {lang==='ar'?'إعادة الترجمة':lang==='ur'?'دوبارہ ترجمہ':lang==='pa'?'ਮੁੜ ਅਨੁਵਾਦ':'Re-translate all'}</Text>
            </TouchableOpacity>
          )}
        </View>
        <View style={st.card}>
          <Text style={st.title}>📅 {t('exam_history')}</Text>
          {history.length === 0
            ? <Text style={{ color: C.textLight }}>{t('no_history')}</Text>
            : history.slice(0, 8).map(h => (
                <View key={h.id} style={st.histRow}>
                  <View>
                    <Text style={st.histScore}>{h.score}/{h.total} · <Text style={{ color: h.score>=27?C.success:C.error }}>{h.score>=27?t('passed'):t('failed')}</Text></Text>
                    <Text style={st.histDate}>{fmtDate(h.date)} · {Math.floor(h.time_seconds/60)}m {h.time_seconds%60}s</Text>
                  </View>
                  <Text style={{ fontSize: 18 }}>{h.score>=27?'🎉':'📚'}</Text>
                </View>
              ))}
        </View>
        <View style={st.card}>
          <Text style={st.title}>⚙️ {t('settings')}</Text>
          {!user?.isGuest && token && (
            <>
              {!showPw ? (
                <TouchableOpacity testID="set-pw-btn" style={st.actionBtn} onPress={() => setShowPw(true)}>
                  <Text style={{ color: C.navy, fontWeight: '700' }}>🔑 {setPasswordLabel[lang] || setPasswordLabel.en}</Text>
                </TouchableOpacity>
              ) : (
                <View style={{ marginBottom: 8 }}>
                  <TextInput
                    testID="new-pw-input"
                    placeholder="••••••"
                    placeholderTextColor={C.textLight}
                    value={newPw}
                    onChangeText={setNewPw}
                    secureTextEntry
                    style={{ backgroundColor: C.surface, borderRadius: R.md, padding: 12, borderWidth: 1, borderColor: C.border, color: C.navy }}
                  />
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                    <TouchableOpacity testID="save-pw-btn" style={[st.actionBtn, { flex: 1, backgroundColor: C.primary }]} onPress={savePw}>
                      <Text style={{ color: '#fff', fontWeight: '700', textAlign: 'center' }}>{pwMsg || (lang==='es'?'Guardar':'Save')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[st.actionBtn, { flex: 1 }]} onPress={() => { setShowPw(false); setNewPw(''); setPwMsg(''); }}>
                      <Text style={{ color: C.navy, fontWeight: '700', textAlign: 'center' }}>{lang==='es'?'Cancelar':'Cancel'}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </>
          )}
          <TouchableOpacity testID="logout-btn" style={st.actionBtn} onPress={onLogout}><Text style={{ color: C.navy, fontWeight: '700' }}>🚪 {t('logout')}</Text></TouchableOpacity>
          <TouchableOpacity testID="clear-btn" style={[st.actionBtn, { backgroundColor: C.errorLight }]} onPress={onClear}><Text style={{ color: C.error, fontWeight: '700' }}>🗑 {t('delete_data')}</Text></TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  head: { alignItems: 'center', marginBottom: 18, marginTop: 8 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  name: { fontWeight: '900', color: C.navy, fontSize: 18 },
  email: { color: C.textMuted, fontSize: 13, marginTop: 2 },
  card: { backgroundColor: '#fff', borderRadius: R.md, padding: S.md, marginBottom: 14, ...SH.card },
  title: { fontWeight: '900', color: C.navy, fontSize: 14, marginBottom: 12 },
  statBox: { flex: 1, backgroundColor: C.primaryLight, borderRadius: R.md, padding: 12, alignItems: 'center' },
  statV: { fontWeight: '900', color: C.navy, fontSize: 18 },
  statL: { color: C.textMuted, fontSize: 10, marginTop: 3, textAlign: 'center' },
  langChip: { borderWidth: 1, borderColor: C.border, borderRadius: R.pill, paddingHorizontal: 12, paddingVertical: 7 },
  langChipActive: { backgroundColor: C.primary, borderColor: C.primary },
  langChipText: { fontSize: 13, color: C.navy, fontWeight: '700' },
  histRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.borderLight },
  histScore: { fontWeight: '700', color: C.navy, fontSize: 14 },
  histDate: { color: C.textLight, fontSize: 12, marginTop: 2 },
  actionBtn: { backgroundColor: C.surface, borderRadius: R.md, padding: 12, marginBottom: 8 },
});
