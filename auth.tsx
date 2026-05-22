import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useAuth } from '@/src/contexts/AuthContext';
import { useLang } from '@/src/contexts/LanguageContext';
import { LANG_LABELS, Lang } from '@/src/data/i18n';
import { C, R, S, SH } from '@/src/theme';

export default function Auth() {
  const router = useRouter();
  const { login, register, loginGuest, loginGoogle } = useAuth();
  const { t, lang, setLang } = useLang();
  const [mode, setMode] = useState<'login'|'register'>('login');
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [err, setErr] = useState(''); const [loading, setLoading] = useState(false);
  const [gLoading, setGLoading] = useState(false);
  const [showLangs, setShowLangs] = useState(false);

  const submit = async () => {
    setErr(''); if (!email || !password) { setErr(t('error')); return; }
    setLoading(true);
    const res = mode === 'login' ? await login(email.trim(), password) : await register(name.trim(), email.trim(), password);
    setLoading(false);
    if (!res.ok) { setErr(res.msg || 'Error'); return; }
    router.replace('/(tabs)');
  };

  const guest = async () => { await loginGuest(); router.replace('/(tabs)'); };

  const google = async () => {
    setErr(''); setGLoading(true);
    const res = await loginGoogle();
    setGLoading(false);
    if (!res.ok && res.msg && res.msg !== 'Cancelled') { setErr(res.msg); return; }
    // On web the redirect already happened; on mobile we land here after success.
    if (res.ok) router.replace('/(tabs)');
  };

  const googleLabel: Record<string, string> = {
    es: 'Continuar con Google', en: 'Continue with Google',
    pa: 'Google ਨਾਲ ਜਾਰੀ ਰੱਖੋ', ur: 'Google کے ساتھ جاری رکھیں', ar: 'المتابعة باستخدام Google',
  };

  return (
    <LinearGradient colors={['#eff6ff','#dbeafe','#e0f2fe']} style={{ flex:1 }}>
      <SafeAreaView style={{ flex:1 }}>
        <KeyboardAvoidingView style={{ flex:1 }} behavior={Platform.OS==='ios'?'padding':'height'}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <TouchableOpacity testID="lang-toggle" style={styles.langBtn} onPress={() => setShowLangs(!showLangs)}>
              <Text style={styles.langText}>{LANG_LABELS[lang].flag} {LANG_LABELS[lang].native}</Text>
            </TouchableOpacity>
            {showLangs && (
              <View style={styles.langList}>
                {(Object.keys(LANG_LABELS) as Lang[]).map(l => (
                  <TouchableOpacity key={l} testID={`lang-${l}`} style={styles.langOpt} onPress={() => { setLang(l); setShowLangs(false); }}>
                    <Text style={styles.langOptText}>{LANG_LABELS[l].flag}  {LANG_LABELS[l].native}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            <View style={{ flex:1, justifyContent:'center' }}>
              <Text style={styles.brand}>Smart<Text style={{ color: C.primary }}>Permiso</Text></Text>
              <Text style={styles.tagline}>{t('tagline')}</Text>
              <View style={styles.card}>
                <Text style={styles.h2}>{mode==='login'?t('welcome_back'):t('register')}</Text>
                <Text style={styles.sub}>{mode==='login'?t('sign_in_sub'):t('create_account_sub')}</Text>
                {mode==='register' && <TextInput testID="name-input" style={styles.input} placeholder={t('name')} placeholderTextColor={C.textLight} value={name} onChangeText={setName} />}
                <TextInput testID="email-input" style={styles.input} placeholder={t('email')} placeholderTextColor={C.textLight} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
                <TextInput testID="password-input" style={styles.input} placeholder={t('password')} placeholderTextColor={C.textLight} value={password} onChangeText={setPassword} secureTextEntry />
                {!!err && <Text style={styles.err}>{err}</Text>}
                <TouchableOpacity testID="submit-btn" style={styles.btn} onPress={submit} disabled={loading}>
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>{mode==='login'?t('login'):t('register')}</Text>}
                </TouchableOpacity>
                <TouchableOpacity testID="toggle-mode" onPress={() => { setMode(mode==='login'?'register':'login'); setErr(''); }}>
                  <Text style={styles.switchText}>{mode==='login'?t('no_account'):t('has_account')} <Text style={{ color: C.primary, fontWeight: '700' }}>{mode==='login'?t('register'):t('login')}</Text></Text>
                </TouchableOpacity>
                <View style={styles.divider} />
                <TouchableOpacity testID="google-btn" style={styles.googleBtn} onPress={google} disabled={gLoading}>
                  {gLoading ? <ActivityIndicator color={C.navy} /> : (
                    <>
                      <Text style={styles.googleIcon}>G</Text>
                      <Text style={styles.googleText}>{googleLabel[lang] || googleLabel.en}</Text>
                    </>
                  )}
                </TouchableOpacity>
                <TouchableOpacity testID="guest-btn" style={styles.guestBtn} onPress={guest}>
                  <Text style={styles.guestText}>{t('continue_guest')} →</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, padding: S.lg },
  langBtn: { alignSelf: 'flex-end', backgroundColor: '#fff', borderRadius: R.pill, paddingHorizontal: 14, paddingVertical: 7, ...SH.card },
  langText: { fontSize: 13, fontWeight: '700', color: C.navy },
  langList: { alignSelf: 'flex-end', backgroundColor: '#fff', borderRadius: R.md, padding: 6, marginTop: 6, ...SH.card },
  langOpt: { paddingHorizontal: 12, paddingVertical: 9 },
  langOptText: { color: C.navy, fontWeight: '600', fontSize: 14 },
  brand: { fontSize: 34, fontWeight: '900', color: C.navy, textAlign: 'center', marginBottom: 8, letterSpacing: -1 },
  tagline: { textAlign: 'center', color: C.textMuted, fontSize: 14, marginBottom: 28 },
  card: { backgroundColor: '#fff', borderRadius: R.lg, padding: S.lg, ...SH.card },
  h2: { fontSize: 22, fontWeight: '900', color: C.navy, marginBottom: 4 },
  sub: { color: C.textMuted, marginBottom: 18, fontSize: 14 },
  input: { backgroundColor: C.surface, borderRadius: R.md, padding: 14, fontSize: 15, color: C.navy, marginBottom: 10, borderWidth: 1, borderColor: C.border },
  err: { color: C.error, fontSize: 13, backgroundColor: C.errorLight, padding: 10, borderRadius: R.sm, marginBottom: 10 },
  btn: { backgroundColor: C.primary, borderRadius: R.md, paddingVertical: 15, alignItems: 'center', marginTop: 4, borderBottomWidth: 4, borderBottomColor: C.primaryDark },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  switchText: { textAlign: 'center', marginTop: 18, color: C.textMuted, fontSize: 14 },
  divider: { height: 1, backgroundColor: C.border, marginVertical: 16 },
  googleBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: '#fff', borderRadius: R.md, paddingVertical: 13, borderWidth: 1.5, borderColor: '#dadce0', marginBottom: 10 },
  googleIcon: { fontSize: 18, fontWeight: '900', color: '#4285f4', backgroundColor: '#fff', width: 22, height: 22, textAlign: 'center', lineHeight: 22, borderRadius: 11 },
  googleText: { color: '#3c4043', fontWeight: '700', fontSize: 14.5 },
  guestBtn: { borderWidth: 1, borderStyle: 'dashed', borderColor: C.border, borderRadius: R.md, padding: 12, alignItems: 'center' },
  guestText: { color: C.textMuted, fontWeight: '700', fontSize: 14 },
});
