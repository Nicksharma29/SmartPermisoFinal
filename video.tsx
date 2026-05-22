// In-app driving lesson player: animated SVG (primary, always works)
// + optional YouTube embed (secondary, can be toggled)
// + "Open in YouTube app" button as final fallback
import { useState } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity, Linking, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useLang } from '@/src/contexts/LanguageContext';
import AnimatedScenario from '@/src/components/AnimatedScenario';
import { Category, CATEGORY_VIDEOS_DIRECT } from '@/src/data/questions';
import { C, R, S, SH } from '@/src/theme';

export default function VideoScreen() {
  const router = useRouter(); const { t, lang } = useLang();
  const params = useLocalSearchParams<{ url: string; title?: string; cat?: Category }>();
  const cat = (params.cat || 'intersections') as Category;
  const embedUrl = decodeURIComponent(params.url || '');
  const directUrl = CATEGORY_VIDEOS_DIRECT[cat] || '';
  const [showYT, setShowYT] = useState(false);

  const ytLabel = lang==='es'?'Ver vídeo de YouTube':lang==='en'?'Show YouTube video':lang==='ar'?'عرض فيديو يوتيوب':lang==='ur'?'یوٹیوب ویڈیو دکھائیں':'YouTube ਵੀਡੀਓ ਦਿਖਾਓ';
  const openYTLabel = lang==='es'?'Abrir en YouTube':lang==='en'?'Open in YouTube':lang==='ar'?'فتح في يوتيوب':lang==='ur'?'یوٹیوب میں کھولیں':'YouTube ਵਿੱਚ ਖੋਲ੍ਹੋ';
  const animTitle = lang==='es'?'Animación interactiva':lang==='en'?'Interactive animation':lang==='ar'?'رسوم متحركة تفاعلية':lang==='ur'?'انٹرایکٹو اینیمیشن':'ਇੰਟਰਐਕਟਿਵ ਐਨੀਮੇਸ਼ਨ';
  const animSub = lang==='es'?'Mira la situación en bucle. La animación SIEMPRE funciona, sin conexión a YouTube.':lang==='en'?'Watch the scenario loop. The animation ALWAYS works, no YouTube needed.':lang==='ar'?'شاهد الحلقة المتكررة. الرسوم المتحركة تعمل دائماً، لا تحتاج يوتيوب.':lang==='ur'?'منظرنامہ لوپ دیکھیں۔ یہ اینیمیشن ہمیشہ کام کرتی ہے۔':'ਦ੍ਰਿਸ਼ ਲੂਪ ਵੇਖੋ। ਇਹ ਐਨੀਮੇਸ਼ਨ ਹਮੇਸ਼ਾ ਕੰਮ ਕਰਦੀ ਹੈ।';

  return (
    <SafeAreaView style={{ flex:1, backgroundColor: C.surface }}>
      <View style={s.bar}>
        <TouchableOpacity testID="back-btn" onPress={() => router.back()}>
          <Text style={s.back}>← {t('back')}</Text>
        </TouchableOpacity>
        {!!params.title && <Text style={s.title} numberOfLines={1}>{params.title}</Text>}
      </View>

      <ScrollView contentContainerStyle={{ padding: S.md, paddingBottom: 30 }}>
        {/* PRIMARY: in-app animated SVG (always works) */}
        <View style={s.card}>
          <Text style={s.cardTitle}>🎬 {animTitle}</Text>
          <Text style={s.cardSub}>{animSub}</Text>
          <View style={{ marginTop: 12 }}>
            <AnimatedScenario cat={cat} label={params.title} />
          </View>
        </View>

        {/* SECONDARY: collapsible YouTube embed */}
        <TouchableOpacity testID="toggle-yt" style={s.ytToggle} onPress={() => setShowYT(v => !v)}>
          <Text style={{ color: '#fff', fontWeight: '800', fontSize: 14 }}>{showYT ? '↑' : '↓'}  ▶ {ytLabel}</Text>
        </TouchableOpacity>
        {showYT && (
          <View style={s.ytBox}>
            {Platform.OS === 'web' ? (
              // @ts-ignore
              <iframe
                src={embedUrl}
                style={{ border: 0, width: '100%', aspectRatio: '16/9', borderRadius: 12 }}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <Text style={{ color: C.textMuted, fontSize: 13, padding: 12 }}>
                {lang==='es'?'Pulsa el botón para ver en YouTube.':'Tap the button to open in YouTube.'}
              </Text>
            )}
            {!!directUrl && (
              <TouchableOpacity testID="open-yt-btn" style={s.openBtn} onPress={() => Linking.openURL(directUrl)}>
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>📺 {openYTLabel}</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', padding: S.md, gap: 14 },
  back: { color: C.primary, fontWeight: '700', fontSize: 14 },
  title: { color: C.navy, fontWeight: '800', fontSize: 15, flex: 1 },
  card: { backgroundColor: '#fff', borderRadius: R.md, padding: S.md, marginBottom: 14, ...SH.card },
  cardTitle: { fontWeight: '900', color: C.navy, fontSize: 16, marginBottom: 4 },
  cardSub: { color: C.textMuted, fontSize: 13, lineHeight: 19 },
  ytToggle: { backgroundColor: C.error, borderRadius: R.md, padding: 14, alignItems: 'center', borderBottomWidth: 3, borderBottomColor: '#991b1b' },
  ytBox: { backgroundColor: '#fff', borderRadius: R.md, padding: 12, marginTop: 10, ...SH.card },
  openBtn: { backgroundColor: C.navy, borderRadius: R.md, padding: 12, alignItems: 'center', marginTop: 8 },
});
