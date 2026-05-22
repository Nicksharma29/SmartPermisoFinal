import { Tabs } from 'expo-router';
import { Home, BookOpen, ClipboardCheck, Sparkles, User } from 'lucide-react-native';
import { useLang } from '@/src/contexts/LanguageContext';
import { C } from '@/src/theme';

export default function TabsLayout() {
  const { t } = useLang();
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: C.primary,
      tabBarInactiveTintColor: C.navySoft,
      tabBarStyle: { borderTopColor: C.border, backgroundColor: '#fff', height: 62, paddingTop: 6, paddingBottom: 8 },
      tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
    }}>
      <Tabs.Screen name="index" options={{ title: t('nav_home'), tabBarIcon: ({color}) => <Home size={22} color={color} />, tabBarTestID: 'tab-home' }} />
      <Tabs.Screen name="lessons" options={{ title: t('nav_lessons'), tabBarIcon: ({color}) => <BookOpen size={22} color={color} />, tabBarTestID: 'tab-lessons' }} />
      <Tabs.Screen name="exam" options={{ title: t('nav_exam'), tabBarIcon: ({color}) => <ClipboardCheck size={22} color={color} />, tabBarTestID: 'tab-exam' }} />
      <Tabs.Screen name="tutor" options={{ title: t('nav_tutor'), tabBarIcon: ({color}) => <Sparkles size={22} color={color} />, tabBarTestID: 'tab-tutor' }} />
      <Tabs.Screen name="profile" options={{ title: t('nav_profile'), tabBarIcon: ({color}) => <User size={22} color={color} />, tabBarTestID: 'tab-profile' }} />
    </Tabs>
  );
}
