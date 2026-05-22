// Interactive SVG priority diagrams — 3 scenarios.
// Tap a vehicle to highlight its priority order (1 → 2 → 3).
import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import Svg, { Circle, Rect, Line, Path, Polygon, G, Text as SvgText } from 'react-native-svg';
import { C, R, S, SH } from '@/src/theme';
import { useLang } from '@/src/contexts/LanguageContext';

const W = 320, H = 280;

// ─── Vehicle component
const Car = ({ x, y, color, label, onPress, active, rotation = 0 }: any) => {
  const cx = x, cy = y;
  return (
    <G transform={`translate(${cx},${cy}) rotate(${rotation})`}>
      {active && <Circle cx={0} cy={0} r={26} fill={color} fillOpacity={0.18} />}
      <Rect x={-12} y={-18} width={24} height={36} rx={5} fill={color} stroke={active ? '#fff' : color} strokeWidth={active ? 3 : 1} />
      <Rect x={-9} y={-13} width={18} height={10} rx={2} fill="#fff" opacity={0.85} />
      <Rect x={-9} y={3} width={18} height={9} rx={2} fill="#fff" opacity={0.5} />
      {label && <SvgText x={0} y={4} fontSize={13} fontWeight="900" textAnchor="middle" fill="#fff">{label}</SvgText>}
    </G>
  );
};

// ─── Scenario 1: Roundabout
const Roundabout = ({ tapped, setTapped, t, lang }: any) => {
  const order = ['B','A','C']; // B inside first, then A entering yields, then C
  const idx = (id: string) => order.indexOf(id) + 1;
  return (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      {/* Roads */}
      <Rect x={0} y={120} width={W} height={40} fill="#cbd5e1" />
      <Rect x={140} y={0} width={40} height={H} fill="#cbd5e1" />
      {/* Lane lines */}
      <Line x1={0} y1={140} x2={120} y2={140} stroke="#fff" strokeWidth={2} strokeDasharray="6 6" />
      <Line x1={200} y1={140} x2={W} y2={140} stroke="#fff" strokeWidth={2} strokeDasharray="6 6" />
      <Line x1={160} y1={0} x2={160} y2={120} stroke="#fff" strokeWidth={2} strokeDasharray="6 6" />
      <Line x1={160} y1={200} x2={160} y2={H} stroke="#fff" strokeWidth={2} strokeDasharray="6 6" />
      {/* Roundabout circle */}
      <Circle cx={160} cy={140} r={60} fill="#94a3b8" />
      <Circle cx={160} cy={140} r={28} fill="#10b981" />
      {/* Direction arrows on roundabout */}
      <Polygon points="160,90 168,100 152,100" fill="#fff" />
      <Polygon points="210,140 200,148 200,132" fill="#fff" />
      <Polygon points="160,190 152,180 168,180" fill="#fff" />
      <Polygon points="110,140 120,132 120,148" fill="#fff" />
      {/* Cars */}
      <G onPress={() => setTapped('A')}>
        <Car x={75} y={140} color={tapped==='A'?C.warning:C.primary} label={idx('A')||'A'} active={tapped==='A'} rotation={90} />
      </G>
      <G onPress={() => setTapped('B')}>
        <Car x={195} y={100} color={tapped==='B'?C.success:'#8b5cf6'} label={idx('B')||'B'} active={tapped==='B'} rotation={180} />
      </G>
      <G onPress={() => setTapped('C')}>
        <Car x={160} y={235} color={tapped==='C'?C.error:'#ec4899'} label={idx('C')||'C'} active={tapped==='C'} rotation={0} />
      </G>
    </Svg>
  );
};

// ─── Scenario 2: Unmarked intersection (priority to the right)
const Unmarked = ({ tapped, setTapped, t, lang }: any) => {
  const order = ['A','B','C']; // A right of B; B right of C
  const idx = (id: string) => order.indexOf(id) + 1;
  return (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect x={0} y={120} width={W} height={40} fill="#cbd5e1" />
      <Rect x={140} y={0} width={40} height={H} fill="#cbd5e1" />
      <Line x1={0} y1={140} x2={140} y2={140} stroke="#fff" strokeWidth={2} strokeDasharray="6 6" />
      <Line x1={180} y1={140} x2={W} y2={140} stroke="#fff" strokeWidth={2} strokeDasharray="6 6" />
      <Line x1={160} y1={0} x2={160} y2={120} stroke="#fff" strokeWidth={2} strokeDasharray="6 6" />
      <Line x1={160} y1={160} x2={160} y2={H} stroke="#fff" strokeWidth={2} strokeDasharray="6 6" />
      {/* Cars (A from right, B from north, C from left) */}
      <G onPress={() => setTapped('A')}>
        <Car x={245} y={140} color={tapped==='A'?C.success:'#8b5cf6'} label={idx('A')||'A'} active={tapped==='A'} rotation={-90} />
      </G>
      <G onPress={() => setTapped('B')}>
        <Car x={160} y={55} color={tapped==='B'?C.warning:C.primary} label={idx('B')||'B'} active={tapped==='B'} rotation={180} />
      </G>
      <G onPress={() => setTapped('C')}>
        <Car x={75} y={140} color={tapped==='C'?C.error:'#ec4899'} label={idx('C')||'C'} active={tapped==='C'} rotation={90} />
      </G>
      <SvgText x={W/2} y={H-12} fontSize={11} fontWeight="800" textAnchor="middle" fill={C.navy}>→ {lang==='es'?'Prioridad a la derecha':'Right has priority'}</SvgText>
    </Svg>
  );
};

// ─── Scenario 3: STOP sign
const StopSign = ({ tapped, setTapped, t, lang }: any) => {
  // A on main road, B at stop — A passes first then B
  const order = ['A','B'];
  const idx = (id: string) => order.indexOf(id) + 1;
  return (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect x={0} y={120} width={W} height={40} fill="#cbd5e1" />
      <Rect x={140} y={160} width={40} height={120} fill="#cbd5e1" />
      <Line x1={0} y1={140} x2={W} y2={140} stroke="#fff" strokeWidth={2} strokeDasharray="6 6" />
      <Line x1={160} y1={160} x2={160} y2={H} stroke="#fff" strokeWidth={2} strokeDasharray="6 6" />
      {/* STOP line */}
      <Line x1={140} y1={160} x2={180} y2={160} stroke="#fff" strokeWidth={4} />
      {/* STOP sign */}
      <Polygon points="210,180 230,180 240,190 240,210 230,220 210,220 200,210 200,190" fill="#ef4444" stroke="#fff" strokeWidth={2} />
      <SvgText x={220} y={205} fontSize={9} fontWeight="900" textAnchor="middle" fill="#fff">STOP</SvgText>
      {/* Cars */}
      <G onPress={() => setTapped('A')}>
        <Car x={80} y={140} color={tapped==='A'?C.success:C.primary} label={idx('A')||'A'} active={tapped==='A'} rotation={90} />
      </G>
      <G onPress={() => setTapped('B')}>
        <Car x={160} y={210} color={tapped==='B'?C.warning:'#f59e0b'} label={idx('B')||'B'} active={tapped==='B'} rotation={0} />
      </G>
      <SvgText x={W/2} y={H-12} fontSize={11} fontWeight="800" textAnchor="middle" fill={C.navy}>{lang==='es'?'STOP cede a la vía principal':'STOP yields to main road'}</SvgText>
    </Svg>
  );
};

const SCENARIOS = [
  { id: 'roundabout', emoji: '🔄', title_es: 'Rotonda', title_en: 'Roundabout', title_pa: 'ਗੋਲ ਚੱਕਰ', title_ur: 'گول چکر', title_ar: 'الدوار',
    rule_es: 'Los vehículos que YA están dentro tienen prioridad. Entras solo cuando no obstaculizas.',
    rule_en: 'Vehicles ALREADY inside have priority. Enter only when you don\'t obstruct.',
    order: ['B','A','C'], explain_es: 'B circula dentro → pasa 1º. A entra y cede a B. C entra después.', explain_en: 'B is inside → goes 1st. A enters and yields to B. C enters after.', component: Roundabout },
  { id: 'unmarked', emoji: '🚦', title_es: 'Cruce sin señales', title_en: 'Unmarked junction', title_pa: 'ਚੌਰਾਹਾ', title_ur: 'چوراہا', title_ar: 'تقاطع',
    rule_es: 'Sin señales: PRIORIDAD AL DE LA DERECHA. Cede a quien viene por tu derecha.',
    rule_en: 'No signs: PRIORITY TO THE RIGHT. Yield to whoever comes from your right.',
    order: ['A','B','C'], explain_es: 'A viene por la derecha de B → pasa 1º. B cede a A pero tiene derecha sobre C → 2º. C cede a todos → 3º.', explain_en: 'A is to B\'s right → goes 1st. B yields to A but has right over C → 2nd. C yields to all → 3rd.', component: Unmarked },
  { id: 'stop', emoji: '🛑', title_es: 'Señal STOP', title_en: 'STOP sign', title_pa: 'STOP ਨਿਸ਼ਾਨ', title_ur: 'STOP نشان', title_ar: 'علامة STOP',
    rule_es: 'STOP = detención TOTAL y ceder paso a la vía principal.',
    rule_en: 'STOP = FULL stop and yield to the main road.',
    order: ['A','B'], explain_es: 'A circula por la principal → pasa 1º. B se detiene en STOP y cede → 2º.', explain_en: 'A is on main road → goes 1st. B stops at STOP and yields → 2nd.', component: StopSign },
];

export default function PriorityDiagram() {
  const { t, lang } = useLang();
  const [scenIdx, setScenIdx] = useState(0);
  const [tapped, setTapped] = useState<string | null>(null);
  const scen = SCENARIOS[scenIdx];
  const Comp = scen.component;
  const title = (scen as any)[`title_${lang}`] || scen.title_es;
  const rule = lang === 'es' ? scen.rule_es : scen.rule_en;
  const explain = lang === 'es' ? scen.explain_es : scen.explain_en;

  const switchScenario = (i: number) => { setScenIdx(i); setTapped(null); };

  return (
    <ScrollView contentContainerStyle={s.scroll}>
      {/* Tabs */}
      <View style={s.tabs}>
        {SCENARIOS.map((sc, i) => (
          <TouchableOpacity key={sc.id} testID={`prio-tab-${sc.id}`} style={[s.tab, scenIdx===i && s.tabActive]} onPress={() => switchScenario(i)}>
            <Text style={[s.tabText, scenIdx===i && { color: '#fff' }]}>{sc.emoji} {(sc as any)[`title_${lang}`] || sc.title_es}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>{scen.emoji} {title}</Text>
        <Text style={s.rule}>{rule}</Text>
        <View style={s.svgBox}>
          <Comp tapped={tapped} setTapped={setTapped} t={t} lang={lang} />
        </View>
        <Text style={s.hint}>👆 {lang==='es'?'Toca un vehículo para ver el orden de prioridad':'Tap a vehicle to see priority order'}</Text>
        <View style={s.legend}>
          {scen.order.map((id, i) => (
            <View key={id} style={s.legendRow}>
              <View style={[s.legendNum, { backgroundColor: i===0?C.success:i===1?C.warning:C.error }]}><Text style={s.legendNumText}>{i+1}</Text></View>
              <Text style={s.legendText}>{lang==='es'?'Vehículo':'Vehicle'} {id}</Text>
            </View>
          ))}
        </View>
        <View style={s.explBox}>
          <Text style={s.explTitle}>💡 {lang==='es'?'Explicación':'Explanation'}</Text>
          <Text style={s.explText}>{explain}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { padding: S.md, paddingBottom: 30 },
  tabs: { flexDirection: 'row', gap: 6, marginBottom: 14, flexWrap: 'wrap' },
  tab: { backgroundColor: '#fff', borderRadius: R.pill, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: C.border },
  tabActive: { backgroundColor: C.primary, borderColor: C.primary },
  tabText: { fontSize: 12, fontWeight: '800', color: C.navy },
  card: { backgroundColor: '#fff', borderRadius: R.md, padding: S.md, ...SH.card },
  cardTitle: { fontSize: 18, fontWeight: '900', color: C.navy, marginBottom: 6 },
  rule: { color: C.navy, lineHeight: 21, fontSize: 13, backgroundColor: C.primaryLight, padding: 10, borderRadius: R.sm, marginBottom: 12 },
  svgBox: { backgroundColor: '#f0f9ff', borderRadius: R.md, padding: 8, alignItems: 'center', marginBottom: 10 },
  hint: { color: C.textMuted, fontSize: 12, textAlign: 'center', marginBottom: 12 },
  legend: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 14, flexWrap: 'wrap', gap: 6 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendNum: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  legendNumText: { color: '#fff', fontWeight: '900', fontSize: 12 },
  legendText: { color: C.navy, fontSize: 12, fontWeight: '700' },
  explBox: { backgroundColor: C.successLight, borderRadius: R.sm, padding: 12 },
  explTitle: { color: C.success, fontWeight: '800', marginBottom: 4, fontSize: 13 },
  explText: { color: C.navy, fontSize: 13, lineHeight: 20 },
});
