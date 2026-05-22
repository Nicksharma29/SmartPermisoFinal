// Animated SVG scenario player — loops a 4-second animation per category.
// Acts as fallback when YouTube video is unavailable, or for offline learning.
import { useEffect, useRef } from 'react';
import { Animated, Easing, View, StyleSheet } from 'react-native';
import Svg, { Circle, Rect, Line, Path, Polygon, G, Text as SvgText } from 'react-native-svg';
import { Category } from '@/src/data/questions';
import { C } from '@/src/theme';

const AnimatedG: any = Animated.createAnimatedComponent(G);
const AnimatedRect: any = Animated.createAnimatedComponent(Rect);

const W = 340, H = 220;

export default function AnimatedScenario({ cat, label }: { cat: Category; label?: string }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(t, { toValue: 1, duration: 4000, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [t]);

  // Translations driven by t (0 → 1)
  const moveX = t.interpolate({ inputRange: [0, 1], outputRange: [-40, W + 40] });
  const moveY = t.interpolate({ inputRange: [0, 1], outputRange: [-40, H + 40] });
  const rotate = t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <View style={s.box}>
      <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {/* Background */}
        <Rect width={W} height={H} fill="#e0f2fe" />

        {/* Per-category background scene */}
        {cat === 'roundabouts' ? (
          <>
            <Rect x={0} y={90} width={W} height={40} fill="#475569" />
            <Rect x={150} y={0} width={40} height={H} fill="#475569" />
            <Circle cx={170} cy={110} r={50} fill="#475569" />
            <Circle cx={170} cy={110} r={26} fill="#16a34a" />
          </>
        ) : cat === 'intersections' ? (
          <>
            <Rect x={0} y={90} width={W} height={40} fill="#475569" />
            <Rect x={150} y={0} width={40} height={H} fill="#475569" />
            <Line x1={0} y1={110} x2={150} y2={110} stroke="#facc15" strokeWidth={2} strokeDasharray="12 10" />
            <Line x1={190} y1={110} x2={W} y2={110} stroke="#facc15" strokeWidth={2} strokeDasharray="12 10" />
          </>
        ) : cat === 'motorway' ? (
          <>
            <Rect x={0} y={60} width={W} height={120} fill="#475569" />
            <Line x1={0} y1={90} x2={W} y2={90} stroke="#fff" strokeWidth={2} strokeDasharray="14 10" />
            <Line x1={0} y1={120} x2={W} y2={120} stroke="#facc15" strokeWidth={2} />
            <Line x1={0} y1={150} x2={W} y2={150} stroke="#fff" strokeWidth={2} strokeDasharray="14 10" />
          </>
        ) : (
          <>
            <Rect x={0} y={90} width={W} height={40} fill="#475569" />
            <Line x1={0} y1={110} x2={W} y2={110} stroke="#facc15" strokeWidth={2} strokeDasharray="12 10" />
          </>
        )}

        {/* Animated vehicle */}
        {cat === 'roundabouts' ? (
          <AnimatedG style={{ transform: [{ rotate }], transformOrigin: '170 110' }}>
            <G transform="translate(170 60)">
              <Rect x={-10} y={-16} width={20} height={32} rx={4} fill={C.primary} />
              <Rect x={-8} y={-12} width={16} height={9} rx={2} fill="#fff" opacity={0.8} />
            </G>
          </AnimatedG>
        ) : cat === 'motorway' ? (
          <>
            <AnimatedG style={{ transform: [{ translateX: moveX }] }}>
              <G transform="translate(0 80) rotate(90)">
                <Rect x={-10} y={-16} width={20} height={32} rx={4} fill="#2563eb" />
                <Rect x={-8} y={-12} width={16} height={9} rx={2} fill="#fff" opacity={0.8} />
              </G>
            </AnimatedG>
            <AnimatedG style={{ transform: [{ translateX: t.interpolate({ inputRange: [0, 1], outputRange: [W + 40, -40] }) }] }}>
              <G transform="translate(0 140) rotate(90)">
                <Rect x={-10} y={-16} width={20} height={32} rx={4} fill="#ef4444" />
                <Rect x={-8} y={-12} width={16} height={9} rx={2} fill="#fff" opacity={0.8} />
              </G>
            </AnimatedG>
          </>
        ) : (
          <AnimatedG style={{ transform: [{ translateX: moveX }] }}>
            <G transform="translate(0 110) rotate(90)">
              <Rect x={-10} y={-16} width={20} height={32} rx={4} fill={C.primary} />
              <Rect x={-8} y={-12} width={16} height={9} rx={2} fill="#fff" opacity={0.8} />
              <Rect x={-8} y={3} width={16} height={8} rx={2} fill="#fff" opacity={0.5} />
            </G>
          </AnimatedG>
        )}

        {/* Label */}
        {label && <SvgText x={W/2} y={H - 14} fontSize={13} fontWeight="800" textAnchor="middle" fill="#0f172a">{label}</SvgText>}
      </Svg>
    </View>
  );
}

const s = StyleSheet.create({
  box: { borderRadius: 16, overflow: 'hidden', backgroundColor: '#000' },
});
