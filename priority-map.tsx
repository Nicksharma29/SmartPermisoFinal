import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { TouchableOpacity } from 'react-native';
import PriorityDiagram from '@/src/components/PriorityDiagram';
import { useLang } from '@/src/contexts/LanguageContext';
import { C, S } from '@/src/theme';

export default function PriorityMap() {
  const router = useRouter(); const { t, lang } = useLang();
  return (
    <SafeAreaView style={{ flex:1, backgroundColor: C.surface }}>
      <View style={{ padding: S.md, paddingBottom: 0 }}>
        <TouchableOpacity testID="back-btn" onPress={() => router.back()} style={{ marginBottom: 12 }}><Text style={{ color: C.primary, fontWeight: '700' }}>{t('back')}</Text></TouchableOpacity>
        <Text style={s.h1}>⚖️ {lang==='es'?'Mapa de prioridades':lang==='en'?'Priority map':lang==='ar'?'خريطة الأولويات':lang==='ur'?'ترجیحی نقشہ':'ਤਰਜੀਹ ਨਕਸ਼ਾ'}</Text>
        <Text style={s.sub}>{lang==='es'?'3 escenarios interactivos. Toca los vehículos para ver quién pasa primero.':lang==='en'?'3 interactive scenarios. Tap vehicles to see who goes first.':lang==='ar'?'٣ سيناريوهات تفاعلية. اضغط على المركبات لمعرفة من يمر أولاً.':lang==='ur'?'3 انٹرایکٹو منظرنامے۔ گاڑیوں پر ٹیپ کریں۔':'3 ਇੰਟਰਐਕਟਿਵ ਮੌਕੇ। ਗੱਡੀਆਂ ਉੱਤੇ ਟੈਪ ਕਰੋ।'}</Text>
      </View>
      <PriorityDiagram />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  h1: { fontSize: 24, fontWeight: '900', color: C.navy, letterSpacing: -0.5 },
  sub: { color: C.textMuted, marginTop: 2, fontSize: 13, marginBottom: 4 },
});
