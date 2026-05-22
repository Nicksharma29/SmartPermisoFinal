// Per-question scenario SVGs — high-precision educational diagrams.
// Each scenario explains a SPECIFIC traffic situation with directional arrows,
// real DGT signs, lane positioning, priority indicators, and traffic actors.
// Falls back to the category-level QuestionVisual if no scenario is mapped.
import React from 'react';
import Svg, { Rect, Circle, Line, Polygon, Path, G, Text as SvgText, Defs, LinearGradient, Stop } from 'react-native-svg';
import {
  SignStop, SignYield, SignNoEntry, SignSpeedLimit, SignNoOvertake, SignNoParking,
  SignMandatoryRoundabout, SignPedestrianWarn, SignTrafficLightWarn, SignDangerCurveRight,
  SignPriorityRoad, SignDangerGeneric,
} from './DGTSigns';

const W = 320, H = 200;
const ROAD = '#475569';
const ASPHALT = '#334155';
const PAINT = '#facc15';

// Re-usable primitives -------------------------------------------------------
const Car = ({ x, y, color = '#2563eb', rot = 0, label = '', dim = false }: any) => (
  <G transform={`translate(${x},${y}) rotate(${rot})`} opacity={dim ? 0.5 : 1}>
    <Rect x={-9} y={-15} width={18} height={30} rx={3} fill={color} stroke="#0f172a" strokeWidth={0.5} />
    <Rect x={-7} y={-11} width={14} height={8} rx={1.5} fill="#fff" opacity={0.85} />
    <Rect x={-7} y={3} width={14} height={6} rx={1.5} fill="#fff" opacity={0.5} />
    {label && <SvgText x={0} y={3} fontSize={10} fontWeight="900" textAnchor="middle" fill="#fff">{label}</SvgText>}
  </G>
);
const Truck = ({ x, y, color = '#f59e0b', rot = 0 }: any) => (
  <G transform={`translate(${x},${y}) rotate(${rot})`}>
    <Rect x={-12} y={-22} width={24} height={44} rx={3} fill={color} stroke="#0f172a" strokeWidth={0.5} />
    <Rect x={-10} y={-18} width={20} height={10} rx={1.5} fill="#fff" opacity={0.85} />
    <SvgText x={0} y={3} fontSize={11} fontWeight="900" textAnchor="middle" fill="#fff">🚛</SvgText>
  </G>
);
const Bike = ({ x, y, rot = 0 }: any) => (
  <G transform={`translate(${x},${y}) rotate(${rot})`}>
    <Circle cx={-6} cy={0} r={5} stroke="#0f172a" strokeWidth={1.5} fill="none" />
    <Circle cx={6} cy={0} r={5} stroke="#0f172a" strokeWidth={1.5} fill="none" />
    <Line x1={-6} y1={0} x2={6} y2={0} stroke="#0f172a" strokeWidth={1.5} />
    <Circle cx={0} cy={-5} r={2} fill="#16a34a" />
  </G>
);
const Pedestrian = ({ x, y, color = '#dc2626' }: any) => (
  <G transform={`translate(${x},${y})`}>
    <Circle cx={0} cy={-5} r={2.5} fill={color} />
    <Line x1={0} y1={-2.5} x2={0} y2={3} stroke={color} strokeWidth={1.8} />
    <Line x1={0} y1={3} x2={-2} y2={8} stroke={color} strokeWidth={1.5} />
    <Line x1={0} y1={3} x2={2} y2={8} stroke={color} strokeWidth={1.5} />
  </G>
);
// Curved priority arrow showing trajectory
const TrajArrow = ({ d, color = '#16a34a', dash = false }: { d: string; color?: string; dash?: boolean }) => (
  <G>
    <Path d={d} stroke={color} strokeWidth={2.5} fill="none" strokeLinecap="round"
      strokeDasharray={dash ? '4 3' : undefined} markerEnd="url(#arrow)" />
  </G>
);
// Banner label
const Banner = ({ x, y, w = 90, text, color = '#16a34a' }: any) => (
  <G transform={`translate(${x},${y})`}>
    <Rect x={-w/2} y={-9} width={w} height={18} rx={9} fill={color} />
    <SvgText x={0} y={4} fontSize={10} fontWeight="900" textAnchor="middle" fill="#fff">{text}</SvgText>
  </G>
);
const Defs1 = () => (
  <Defs>
    <Polygon id="arrowhead" points="0,0 8,4 0,8" fill="#16a34a" />
  </Defs>
);

// Wraps a child Svg with sign placement (sign at top-right corner)
const WithSign = ({ sign, children }: { sign?: React.ReactNode; children: React.ReactNode }) => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    {children}
    {sign && <G transform={`translate(${W - 44}, 8)`}>{sign}</G>}
  </Svg>
);

// i18n labels for in-SVG banners — kept simple (no Claude round-trip for these few strings).
// Reads global lang from LanguageContext via a small singleton (set by App).
const LABELS: Record<string, Record<string, string>> = {
  cede_exterior: { es: 'Cede al carril exterior', en: 'Yield to outer lane', pa: 'ਬਾਹਰੀ ਲੇਨ ਨੂੰ ਜਗ੍ਹਾ ਦਿਓ', ur: 'بیرونی لین کو راستہ دیں', ar: 'افسح للممر الخارجي' },
  stop_yield: { es: 'Detente y cede paso', en: 'Stop and give way', pa: 'ਰੁਕੋ ਅਤੇ ਜਗ੍ਹਾ ਦਿਓ', ur: 'رکیں اور راستہ دیں', ar: 'توقف وافسح الطريق' },
  cyclist_safe: { es: '1,5 m + NO superar límite', en: '1.5 m + DO NOT exceed limit', pa: '1.5 ਮੀ + ਹੱਦ ਨਾ ਟੱਪੋ', ur: '1.5 m + حد سے زیادہ نہ', ar: '1.5 م + لا تتجاوز الحد' },
  right_first: { es: 'Derecha pasa 1°', en: 'Right goes first', pa: 'ਸੱਜਾ ਪਹਿਲਾਂ ਜਾਂਦਾ ਹੈ', ur: 'دائیں پہلے', ar: 'اليمين أولاً' },
  dipped_150m: { es: 'Cruce antes de 150 m', en: 'Dipped before 150 m', pa: '150 ਮੀ ਤੋਂ ਪਹਿਲਾਂ', ur: '150m سے پہلے', ar: 'قبل 150 م' },
  distance_x2: { es: 'Distancia x2', en: 'Distance x2', pa: 'ਦੂਰੀ x2', ur: 'فاصلہ x2', ar: 'المسافة x2' },
  ped_priority: { es: 'Peatón = prioridad', en: 'Pedestrian = priority', pa: 'ਪੈਦਲ ਯਾਤਰੀ = ਪਹਿਲ', ur: 'پیدل = ترجیح', ar: 'مشاة = أولوية' },
  tunnel_lights: { es: 'Luces ON · distancia 100 m', en: 'Lights ON · 100 m gap', pa: 'ਲਾਈਟਾਂ ਚਾਲੂ · 100 ਮੀ', ur: 'لائٹس آن · 100m', ar: 'الأنوار · 100 م' },
  yield_round: { es: 'Cede a glorieta', en: 'Yield to roundabout', pa: 'ਚੱਕਰ ਨੂੰ ਜਗ੍ਹਾ ਦਿਓ', ur: 'گول چکر کو راستہ', ar: 'افسح للدوار' },
  brake_engine: { es: 'Freno motor', en: 'Engine braking', pa: 'ਇੰਜਣ ਬਰੇਕ', ur: 'انجن بریک', ar: 'فرامل المحرك' },
  no_neutral: { es: 'Punto muerto', en: 'No neutral', pa: 'ਨਿਊਟਰਲ ਨਹੀਂ', ur: 'نیوٹرل نہیں', ar: 'ليس محايد' },
  min_5m: { es: '5 m mínimo', en: '5 m minimum', pa: '5 ਮੀ ਘੱਟੋ-ਘੱਟ', ur: '5m کم از کم', ar: '5 م كحد أدنى' },
  // v3.8 additional banner labels
  fog_lights: { es: 'Niebla: antiniebla ON', en: 'Fog: front fog ON', pa: 'ਧੁੰਦ: ਫੋਗ ਲਾਈਟ ON', ur: 'دھند: فوگ لائٹ آن', ar: 'ضباب: أنوار الضباب' },
  fog_distance: { es: 'Reduce velocidad · aumenta distancia', en: 'Slow down · increase distance', pa: 'ਗਤੀ ਘਟਾਓ · ਦੂਰੀ ਵਧਾਓ', ur: 'رفتار کم · فاصلہ بڑھائیں', ar: 'خفف السرعة · زد المسافة' },
  yield_emergency: { es: 'Cede paso · arcén derecho', en: 'Yield · right shoulder', pa: 'ਰਾਹ ਛੱਡੋ · ਸੱਜਾ ਪਾਸਾ', ur: 'راستہ دیں · دائیں طرف', ar: 'افسح · الجانب الأيمن' },
  school_zone: { es: 'Zona escolar 30 km/h', en: 'School zone 30 km/h', pa: 'ਸਕੂਲ ਖੇਤਰ 30', ur: 'اسکول زون 30', ar: 'منطقة مدرسية 30' },
  level_crossing: { es: 'Paso a nivel · Detente', en: 'Level crossing · Stop', pa: 'ਰੇਲ ਕ੍ਰਾਸਿੰਗ · ਰੁਕੋ', ur: 'ریلوے کراسنگ · رکیں', ar: 'مزلقان · توقف' },
  narrow_yield: { es: 'Quien baja cede a quien sube', en: 'Descender yields to climber', pa: 'ਉਤਰਨ ਵਾਲਾ ਚੜ੍ਹਨ ਵਾਲੇ ਨੂੰ ਜਗ੍ਹਾ', ur: 'اترنے والا چڑھنے والے کو راستہ', ar: 'النازل يفسح للصاعد' },
  complex_roundabout: { es: 'Glorieta multi-carril', en: 'Multi-lane roundabout', pa: 'ਮਲਟੀ-ਲੇਨ ਚੱਕਰ', ur: 'ملٹی لین گول چکر', ar: 'دوار متعدد المسارات' },
  merge_yield: { es: 'Cede al carril principal', en: 'Yield to main lane', pa: 'ਮੁੱਖ ਲੇਨ ਨੂੰ ਜਗ੍ਹਾ', ur: 'مین لین کو راستہ', ar: 'افسح للمسار الرئيسي' },
  moto_safe_overtake: { es: '1,5 m al adelantar moto', en: '1.5 m to overtake bike', pa: '1.5 ਮੀ ਮੋਟਰਸਾਈਕਲ ਤੋਂ', ur: '1.5 میٹر موٹرسائیکل سے', ar: '1.5 م لتجاوز الدراجة' },
  beach_caution: { es: 'Tráfico turístico · 30 km/h', en: 'Tourist traffic · 30 km/h', pa: 'ਸੈਲਾਨੀ ਟ੍ਰੈਫਿਕ · 30', ur: 'سیاحتی ٹریفک · 30', ar: 'حركة سياحية · 30' },
};
// Single global setter — App reads useLang() then calls this once
let CURRENT_LANG: 'es' | 'en' | 'pa' | 'ur' | 'ar' = 'es';
export function setScenarioLang(l: typeof CURRENT_LANG) { CURRENT_LANG = l; }
const L = (k: string) => (LABELS[k] && LABELS[k][CURRENT_LANG]) || (LABELS[k] && LABELS[k].es) || k;

// ── Scenarios ──────────────────────────────────────────────────────────────

export const Sc_RoundaboutInnerExit = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#e0f2fe" />
    {/* Roundabout double ring */}
    <Circle cx={160} cy={100} r={68} fill={ROAD} />
    <Circle cx={160} cy={100} r={42} fill="#e0f2fe" stroke={PAINT} strokeWidth={1.5} strokeDasharray="6 4" />
    <Circle cx={160} cy={100} r={22} fill="#475569" />
    <Circle cx={160} cy={100} r={22} fill="#84cc16" opacity={0.7} />
    {/* Outer & inner lane divider */}
    <Circle cx={160} cy={100} r={55} fill="none" stroke="#fff" strokeWidth={1.5} strokeDasharray="6 5" />
    {/* Inner-lane car turning right to exit */}
    <Car x={140} y={75} color="#ef4444" rot={45} label="ME" />
    {/* Outer-lane car going straight (priority) */}
    <Car x={210} y={108} color="#1d4ed8" rot={180} />
    {/* Conflict arrows */}
    <Path d="M 142 80 Q 175 80 215 105" stroke="#ef4444" strokeWidth={2} fill="none" strokeDasharray="3 3" />
    <Path d="M 205 102 L 175 100" stroke="#1d4ed8" strokeWidth={2.5} fill="none" markerEnd="url(#arrow)" />
    {/* Warning */}
    <Rect x={8} y={8} width={130} height={26} rx={6} fill="#fbbf24" />
    <SvgText x={73} y={26} fontSize={11} fontWeight="900" textAnchor="middle" fill="#1e293b">⚠️ {L('cede_exterior')}</SvgText>
  </Svg>
);

export const Sc_StopJunction = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#e0f2fe" />
    {/* Cross intersection */}
    <Rect x={0} y={80} width={W} height={50} fill={ROAD} />
    <Rect x={130} y={0} width={50} height={H} fill={ROAD} />
    <Line x1={0} y1={105} x2={120} y2={105} stroke={PAINT} strokeWidth={2} strokeDasharray="10 6" />
    <Line x1={190} y1={105} x2={W} y2={105} stroke={PAINT} strokeWidth={2} strokeDasharray="10 6" />
    <Line x1={155} y1={0} x2={155} y2={70} stroke={PAINT} strokeWidth={2} strokeDasharray="10 6" />
    <Line x1={155} y1={140} x2={155} y2={H} stroke={PAINT} strokeWidth={2} strokeDasharray="10 6" />
    {/* Solid white stop line for us */}
    <Rect x={130} y={138} width={50} height={5} fill="#fff" />
    {/* Our car (south, approaching stop) */}
    <Car x={155} y={170} color="#dc2626" rot={0} label="" />
    {/* Cross-traffic car (east, has priority) */}
    <Car x={50} y={105} color="#1d4ed8" rot={90} />
    {/* STOP sign */}
    <G transform={`translate(195,140)`}><SignStop size={42} /></G>
    {/* Yield trajectory */}
    <Path d="M 70 105 L 110 105" stroke="#1d4ed8" strokeWidth={2.5} fill="none" markerEnd="url(#arrow)" />
    <Banner x={70} y={185} w={140} text={`🛑 ${L('stop_yield')}`} color="#dc2626" />
  </Svg>
);

export const Sc_CyclistOvertake = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#e0f2fe" />
    <Rect x={0} y={70} width={W} height={70} fill={ROAD} />
    <Line x1={0} y1={105} x2={W} y2={105} stroke="#fff" strokeWidth={2} strokeDasharray="14 8" />
    {/* Cyclist on right */}
    <Bike x={120} y={125} rot={90} />
    {/* Our car overtaking (partial opposite invasion) */}
    <Car x={70} y={85} color="#2563eb" rot={90} label="ME" />
    {/* Oncoming car (must not collide) */}
    <Car x={280} y={85} color="#94a3b8" rot={-90} dim />
    {/* Lateral distance markers */}
    <Line x1={108} y1={125} x2={108} y2={92} stroke="#fbbf24" strokeWidth={1.5} strokeDasharray="2 2" />
    <SvgText x={94} y={112} fontSize={11} fontWeight="900" fill="#fbbf24">1,5 m</SvgText>
    {/* Trajectory arrows */}
    <Path d="M 85 85 L 200 85" stroke="#2563eb" strokeWidth={2.5} fill="none" markerEnd="url(#arrow)" />
    <Banner x={W/2} y={20} w={220} text={`⚠️ ${L('cyclist_safe')}`} color="#dc2626" />
  </Svg>
);

export const Sc_PriorityRight = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#e0f2fe" />
    <Rect x={0} y={80} width={W} height={50} fill={ROAD} />
    <Rect x={130} y={0} width={50} height={H} fill={ROAD} />
    {/* Lane paint */}
    <Line x1={0} y1={105} x2={120} y2={105} stroke={PAINT} strokeWidth={2} strokeDasharray="10 6" />
    <Line x1={190} y1={105} x2={W} y2={105} stroke={PAINT} strokeWidth={2} strokeDasharray="10 6" />
    <Line x1={155} y1={0} x2={155} y2={70} stroke={PAINT} strokeWidth={2} strokeDasharray="10 6" />
    <Line x1={155} y1={140} x2={155} y2={H} stroke={PAINT} strokeWidth={2} strokeDasharray="10 6" />
    {/* Our car (left side, going right) */}
    <Car x={50} y={105} color="#2563eb" rot={90} label="ME" />
    {/* Right-priority car (from south, going up) */}
    <Car x={155} y={170} color="#16a34a" rot={0} label="1°" />
    {/* Arrows */}
    <Path d="M 155 160 L 155 100" stroke="#16a34a" strokeWidth={2.5} fill="none" markerEnd="url(#arrow)" />
    <Path d="M 65 105 L 120 105" stroke="#2563eb" strokeWidth={2.5} fill="none" strokeDasharray="3 3" markerEnd="url(#arrow)" />
    <Banner x={W/2} y={20} w={210} text={`🟢 ${L('right_first')}`} color="#16a34a" />
  </Svg>
);

export const Sc_NightOncoming = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#0f172a" />
    <Rect x={0} y={70} width={W} height={70} fill={ASPHALT} />
    <Line x1={0} y1={105} x2={W} y2={105} stroke={PAINT} strokeWidth={2} strokeDasharray="14 8" />
    {/* Our car */}
    <Car x={70} y={85} color="#2563eb" rot={90} />
    {/* Headlight cones (dipped) */}
    <Polygon points="86,80 140,70 140,100" fill="#fde047" opacity={0.35} />
    <Polygon points="86,90 140,80 140,110" fill="#fde047" opacity={0.35} />
    {/* Oncoming car */}
    <Car x={250} y={120} color="#dc2626" rot={-90} />
    <Polygon points="234,115 180,105 180,135" fill="#fde047" opacity={0.35} />
    {/* Distance label */}
    <Line x1={95} y1={150} x2={235} y2={150} stroke="#fcd34d" strokeWidth={1.5} strokeDasharray="2 2" />
    <SvgText x={165} y={165} fontSize={11} fontWeight="900" textAnchor="middle" fill="#fcd34d">≥ 150 m → cambia a cruce</SvgText>
    <Banner x={W/2} y={20} w={210} text={`🌙 ${L('dipped_150m')}`} color="#1d4ed8" />
  </Svg>
);

export const Sc_WetDistance = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#cbd5e1" />
    <Rect x={0} y={70} width={W} height={70} fill="#1e293b" />
    {/* Wet shine */}
    <Rect x={0} y={70} width={W} height={70} fill="#3b82f6" opacity={0.15} />
    <Line x1={0} y1={105} x2={W} y2={105} stroke={PAINT} strokeWidth={2} strokeDasharray="14 8" />
    {/* Rain */}
    {[...Array(12)].map((_, i) => (
      <Line key={i} x1={20 + i*25} y1={5} x2={15 + i*25} y2={25} stroke="#60a5fa" strokeWidth={1.5} opacity={0.7} />
    ))}
    {/* Front car */}
    <Car x={230} y={105} color="#16a34a" rot={90} />
    {/* Our car (well back) */}
    <Car x={70} y={105} color="#2563eb" rot={90} label="ME" />
    {/* Distance marker */}
    <Line x1={88} y1={150} x2={212} y2={150} stroke="#fcd34d" strokeWidth={1.5} strokeDasharray="2 2" />
    <SvgText x={150} y={165} fontSize={11} fontWeight="900" textAnchor="middle" fill="#1e293b">4 segundos en mojado</SvgText>
    <Banner x={W/2} y={20} w={170} text={`🌧 ${L('distance_x2')}`} color="#1d4ed8" />
  </Svg>
);

export const Sc_BreakdownShoulder = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#fef3c7" />
    <Rect x={0} y={70} width={W} height={70} fill={ROAD} />
    <Line x1={0} y1={105} x2={W} y2={105} stroke="#fff" strokeWidth={2} strokeDasharray="14 8" />
    {/* Shoulder */}
    <Rect x={0} y={140} width={W} height={28} fill="#94a3b8" />
    <Line x1={0} y1={140} x2={W} y2={140} stroke="#fff" strokeWidth={2} />
    {/* Broken-down car with hazards */}
    <Car x={140} y={155} color="#ef4444" rot={90} />
    <Circle cx={128} cy={148} r={3.5} fill="#fde047" />
    <Circle cx={128} cy={162} r={3.5} fill="#fde047" />
    {/* Triangle 50 m away */}
    <Polygon points="240,158 250,140 260,158" fill="#fff" stroke="#dc2626" strokeWidth={2} />
    <SvgText x={250} y={177} fontSize={10} fontWeight="900" textAnchor="middle" fill="#dc2626">50 m</SvgText>
    {/* Person with vest */}
    <Pedestrian x={175} y={155} color="#fde047" />
    {/* 112 banner */}
    <Banner x={60} y={22} w={100} text="🆘 112" color="#dc2626" />
  </Svg>
);

export const Sc_PedestrianCrossing = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#e0f2fe" />
    <Rect x={0} y={70} width={W} height={70} fill={ROAD} />
    <Line x1={0} y1={105} x2={W} y2={105} stroke={PAINT} strokeWidth={2} strokeDasharray="14 8" />
    {/* Zebra crossing */}
    {[...Array(6)].map((_, i) => (
      <Rect key={i} x={140 + i*8} y={70} width={5} height={70} fill="#fff" />
    ))}
    {/* Pedestrian crossing */}
    <Pedestrian x={170} y={110} color="#0f172a" />
    {/* Our car approaching */}
    <Car x={60} y={105} color="#2563eb" rot={90} label="ME" />
    {/* Stop arrow */}
    <Line x1={80} y1={105} x2={130} y2={105} stroke="#dc2626" strokeWidth={2.5} fill="none" strokeDasharray="4 3" />
    <SvgText x={102} y={92} fontSize={11} fontWeight="900" textAnchor="middle" fill="#dc2626">CEDE</SvgText>
    <Banner x={W/2} y={22} w={200} text={`🚸 ${L('ped_priority')}`} color="#dc2626" />
  </Svg>
);

export const Sc_TunnelEntry = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#1e293b" />
    {/* Tunnel entrance arch */}
    <Path d="M 30 170 L 30 90 Q 30 30 160 30 Q 290 30 290 90 L 290 170 Z" fill="#0f172a" stroke="#475569" strokeWidth={3} />
    {/* Inner glow */}
    <Path d="M 50 170 L 50 95 Q 50 50 160 50 Q 270 50 270 95 L 270 170 Z" fill="#1e293b" />
    {/* Road */}
    <Rect x={50} y={130} width={220} height={40} fill={ASPHALT} />
    <Line x1={50} y1={150} x2={270} y2={150} stroke={PAINT} strokeWidth={2} strokeDasharray="10 6" />
    {/* Approaching car with lights ON */}
    <Car x={160} y={155} color="#2563eb" rot={0} />
    <Polygon points="151,140 130,125 145,125" fill="#fde047" opacity={0.7} />
    <Polygon points="169,140 190,125 175,125" fill="#fde047" opacity={0.7} />
    {/* Distance label */}
    <Banner x={W/2} y={20} w={230} text={`🚇 ${L('tunnel_lights')}`} color="#fcd34d" />
  </Svg>
);

export const Sc_MountainDescent = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#dbeafe" />
    {/* Mountains */}
    <Polygon points="0,140 60,40 110,100 160,30 220,90 290,50 320,140" fill="#94a3b8" />
    <Polygon points="80,80 110,40 140,80" fill="#fff" />
    {/* Road sloping down */}
    <Polygon points="0,160 30,170 290,80 320,90 290,180 0,180" fill={ROAD} />
    <Line x1="20,165 280,80" x2="" y2="" stroke="" />
    <Line x1={30} y1={170} x2={290} y2={85} stroke={PAINT} strokeWidth={2} strokeDasharray="10 5" />
    {/* Truck going down */}
    <Truck x={210} y={120} rot={-25} />
    {/* Gear indicator */}
    <Rect x={10} y={10} width={120} height={36} rx={6} fill="#16a34a" />
    <SvgText x={70} y={32} fontSize={12} fontWeight="900" textAnchor="middle" fill="#fff">⚙️ {L('brake_engine')}</SvgText>
    {/* Cross icon over neutral */}
    <Rect x={140} y={10} width={120} height={36} rx={6} fill="#dc2626" />
    <SvgText x={200} y={32} fontSize={11} fontWeight="900" textAnchor="middle" fill="#fff">🚫 {L('no_neutral')}</SvgText>
  </Svg>
);

export const Sc_AlcoholLimits = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#f5f3ff" />
    {/* Title */}
    <SvgText x={W/2} y={26} fontSize={14} fontWeight="900" textAnchor="middle" fill="#7c3aed">Tasas de alcohol (mg/l)</SvgText>
    {/* Bars */}
    {[
      { lim: 0.15, label: 'Novel / Pro', color: '#16a34a', y: 50 },
      { lim: 0.25, label: 'General', color: '#facc15', y: 80 },
      { lim: 0.50, label: 'Muy grave', color: '#f97316', y: 110 },
      { lim: 0.60, label: 'PENAL', color: '#dc2626', y: 140 },
    ].map((b, i) => (
      <G key={i}>
        <Rect x={10} y={b.y} width={b.lim * 400} height={22} rx={4} fill={b.color} />
        <SvgText x={15} y={b.y + 16} fontSize={11} fontWeight="900" fill="#fff">{b.lim.toFixed(2)}</SvgText>
        <SvgText x={10 + b.lim * 400 + 8} y={b.y + 16} fontSize={11} fontWeight="800" fill="#0f172a">{b.label}</SvgText>
      </G>
    ))}
  </Svg>
);

export const Sc_RoundaboutEntry = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#e0f2fe" />
    <Circle cx={160} cy={100} r={65} fill={ROAD} />
    <Circle cx={160} cy={100} r={22} fill="#84cc16" opacity={0.6} />
    {/* Approach road from south */}
    <Rect x={140} y={140} width={40} height={60} fill={ROAD} />
    <Line x1={160} y1={155} x2={160} y2={200} stroke={PAINT} strokeWidth={2} strokeDasharray="8 6" />
    {/* Yield triangles painted on road */}
    <Polygon points="148,145 172,145 160,155" fill="#fff" />
    {/* Our car at entry */}
    <Car x={160} y={180} color="#2563eb" rot={0} label="ME" />
    {/* Roundabout car with priority */}
    <Car x={100} y={95} color="#16a34a" rot={75} label="1°" />
    {/* Yield sign */}
    <G transform={`translate(112,158)`}><SignYield size={36} /></G>
    {/* Arrow */}
    <Path d="M 110 100 Q 130 85 150 80" stroke="#16a34a" strokeWidth={2.5} fill="none" markerEnd="url(#arrow)" />
    <Banner x={W/2} y={22} w={210} text={`🔄 ${L('yield_round')}`} color="#16a34a" />
  </Svg>
);

export const Sc_HighwayLanes = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#dbeafe" />
    <Rect x={0} y={40} width={W} height={130} fill={ROAD} />
    <Line x1={0} y1={70} x2={W} y2={70} stroke="#fff" strokeWidth={2} strokeDasharray="14 8" />
    <Line x1={0} y1={105} x2={W} y2={105} stroke={PAINT} strokeWidth={3} />
    <Line x1={0} y1={140} x2={W} y2={140} stroke="#fff" strokeWidth={2} strokeDasharray="14 8" />
    {/* Lane labels */}
    <SvgText x={W - 12} y={58} fontSize={10} fontWeight="800" textAnchor="end" fill="#fff">Adelantamiento</SvgText>
    <SvgText x={W - 12} y={92} fontSize={10} fontWeight="800" textAnchor="end" fill="#fff">Normal</SvgText>
    <SvgText x={W - 12} y={128} fontSize={10} fontWeight="800" textAnchor="end" fill="#fff">Lento / camiones</SvgText>
    {/* Cars */}
    <Car x={80} y={55} color="#2563eb" rot={90} />
    <Car x={180} y={88} color="#ef4444" rot={90} />
    <Truck x={250} y={122} rot={90} />
    {/* Speed sign */}
    <G transform={`translate(${W-46},2)`}><SignSpeedLimit size={36} limit={120} /></G>
  </Svg>
);

export const Sc_ParkingDistance = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#e0f2fe" />
    <Rect x={0} y={70} width={W} height={70} fill={ROAD} />
    <Line x1={0} y1={105} x2={W} y2={105} stroke={PAINT} strokeWidth={2} strokeDasharray="10 5" />
    {/* Crossroad */}
    <Rect x={210} y={0} width={50} height={H} fill={ROAD} />
    {/* Parked car too close */}
    <Car x={195} y={130} color="#dc2626" rot={90} />
    {/* Forbidden marker */}
    <Line x1={185} y1={120} x2={205} y2={140} stroke="#dc2626" strokeWidth={3} />
    <Line x1={205} y1={120} x2={185} y2={140} stroke="#dc2626" strokeWidth={3} />
    {/* OK distance ruler */}
    <Line x1={50} y1={155} x2={195} y2={155} stroke="#16a34a" strokeWidth={1.5} strokeDasharray="3 2" />
    <SvgText x={120} y={170} fontSize={11} fontWeight="900" textAnchor="middle" fill="#16a34a">{L('min_5m')}</SvgText>
    <G transform={`translate(${W-46},6)`}><SignNoParking size={38} /></G>
  </Svg>
);

// ── v3.8 Additional scenarios ──────────────────────────────────────────────

export const Sc_FogDriving = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#cbd5e1" />
    {/* Fog gradient */}
    <Defs>
      <LinearGradient id="fog" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor="#f1f5f9" stopOpacity="0.95" />
        <Stop offset="1" stopColor="#e2e8f0" stopOpacity="0.7" />
      </LinearGradient>
    </Defs>
    <Rect x={0} y={0} width={W} height={H} fill="url(#fog)" opacity={0.6} />
    <Rect x={0} y={70} width={W} height={70} fill={ASPHALT} opacity={0.85} />
    <Line x1={0} y1={105} x2={W} y2={105} stroke={PAINT} strokeWidth={2} strokeDasharray="14 8" opacity={0.4} />
    {/* Our car */}
    <Car x={70} y={105} color="#2563eb" rot={90} label="ME" />
    {/* Front fog beams */}
    <Polygon points="86,98 130,90 130,120 86,112" fill="#fde047" opacity={0.45} />
    {/* Front car barely visible */}
    <Car x={210} y={105} color="#94a3b8" rot={90} dim />
    <Banner x={W/2} y={20} w={210} text={`🌫 ${L('fog_lights')}`} color="#475569" />
    <SvgText x={W/2} y={185} fontSize={10} fontWeight="800" textAnchor="middle" fill="#475569">{L('fog_distance')}</SvgText>
  </Svg>
);

export const Sc_EmergencyVehicle = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#e0f2fe" />
    <Rect x={0} y={70} width={W} height={70} fill={ROAD} />
    <Line x1={0} y1={105} x2={W} y2={105} stroke={PAINT} strokeWidth={2} strokeDasharray="14 8" />
    {/* Our car pulled to right */}
    <Car x={70} y={120} color="#2563eb" rot={90} />
    {/* Ambulance in left lane with siren effect */}
    <Truck x={250} y={88} color="#dc2626" rot={90} />
    <Circle cx={262} cy={70} r={6} fill="#3b82f6" opacity={0.7} />
    <Circle cx={238} cy={70} r={6} fill="#dc2626" opacity={0.7} />
    {/* Sound waves */}
    <Path d="M 220 88 Q 215 75 220 62" stroke="#3b82f6" strokeWidth={1.5} fill="none" />
    <Path d="M 215 88 Q 207 73 215 58" stroke="#3b82f6" strokeWidth={1.2} fill="none" opacity={0.6} />
    <Path d="M 280 88 Q 285 75 280 62" stroke="#dc2626" strokeWidth={1.5} fill="none" />
    {/* Yield arrow */}
    <Path d="M 90 105 L 90 130" stroke="#16a34a" strokeWidth={2.5} markerEnd="url(#arrow)" fill="none" />
    <Banner x={W/2} y={20} w={210} text={`🚑 ${L('yield_emergency')}`} color="#dc2626" />
  </Svg>
);

export const Sc_LowEmissionZone = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#dcfce7" />
    {/* City buildings */}
    <Rect x={20} y={50} width={50} height={70} fill="#94a3b8" />
    <Rect x={70} y={30} width={40} height={90} fill="#64748b" />
    <Rect x={110} y={60} width={50} height={60} fill="#94a3b8" />
    {/* Windows */}
    {[...Array(4)].map((_, i) => (
      <G key={i}>
        <Rect x={28} y={60 + i*14} width={8} height={8} fill="#fde047" />
        <Rect x={48} y={60 + i*14} width={8} height={8} fill="#fde047" />
      </G>
    ))}
    {/* Road */}
    <Rect x={0} y={130} width={W} height={50} fill={ROAD} />
    <Line x1={0} y1={155} x2={W} y2={155} stroke={PAINT} strokeWidth={2} strokeDasharray="10 6" />
    {/* Eco car (electric) */}
    <Car x={120} y={150} color="#16a34a" rot={90} label="EV" />
    {/* Petrol car blocked */}
    <Car x={250} y={155} color="#dc2626" rot={90} />
    <Line x1={235} y1={140} x2={265} y2={170} stroke="#dc2626" strokeWidth={3} />
    {/* ZBE label */}
    <Rect x={170} y={6} width={140} height={32} rx={6} fill="#16a34a" />
    <SvgText x={240} y={28} fontSize={13} fontWeight="900" textAnchor="middle" fill="#fff">🌱 ZBE / LEZ</SvgText>
  </Svg>
);

export const Sc_SchoolZone = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#fef3c7" />
    <Rect x={0} y={80} width={W} height={60} fill={ROAD} />
    <Line x1={0} y1={110} x2={W} y2={110} stroke={PAINT} strokeWidth={2} strokeDasharray="14 8" />
    {/* Zebra crossing */}
    {[...Array(6)].map((_, i) => (
      <Rect key={i} x={140 + i*8} y={80} width={5} height={60} fill="#fff" />
    ))}
    {/* School building */}
    <Rect x={210} y={20} width={90} height={50} fill="#fbbf24" stroke="#0f172a" strokeWidth={1} />
    <Polygon points="210,20 255,5 300,20" fill="#dc2626" />
    <SvgText x={255} y={48} fontSize={10} fontWeight="900" textAnchor="middle" fill="#fff">SCHOOL</SvgText>
    {/* Children */}
    <Pedestrian x={155} y={108} color="#dc2626" />
    <Pedestrian x={165} y={113} color="#2563eb" />
    {/* Slow car */}
    <Car x={70} y={108} color="#2563eb" rot={90} label="20" />
    {/* Speed sign 30 */}
    <G transform={`translate(${W-50},44)`}><SignSpeedLimit size={36} limit={30} /></G>
    <Banner x={70} y={20} w={130} text={`🧒 ${L('school_zone')}`} color="#dc2626" />
  </Svg>
);

export const Sc_LevelCrossing = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#e0f2fe" />
    <Rect x={0} y={90} width={W} height={50} fill={ROAD} />
    <Line x1={0} y1={115} x2={W} y2={115} stroke={PAINT} strokeWidth={2} strokeDasharray="10 6" />
    {/* Train tracks */}
    <Rect x={130} y={40} width={60} height={H-40} fill="#78716c" />
    <Rect x={140} y={40} width={6} height={H-40} fill="#0f172a" />
    <Rect x={172} y={40} width={6} height={H-40} fill="#0f172a" />
    {/* Sleepers */}
    {[...Array(8)].map((_, i) => (
      <Rect key={i} x={130} y={50 + i*18} width={60} height={4} fill="#0f172a" />
    ))}
    {/* Barrier (closed) */}
    <Rect x={120} y={88} width={80} height={4} fill="#dc2626" />
    <Rect x={120} y={88} width={80} height={4} fill="#fff" strokeDasharray="8 8" stroke="#dc2626" strokeWidth={1} />
    {/* Stopped car */}
    <Car x={70} y={115} color="#2563eb" rot={90} />
    {/* Train icon */}
    <SvgText x={160} y={32} fontSize={20} textAnchor="middle">🚂</SvgText>
    <Banner x={W/2} y={20} w={180} text={`🛑 ${L('level_crossing')}`} color="#dc2626" />
  </Svg>
);

export const Sc_NarrowRoad = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#dcfce7" />
    {/* Mountain edges */}
    <Polygon points="0,40 80,90 0,140" fill="#94a3b8" />
    <Polygon points={`${W},40 ${W-80},90 ${W},140`} fill="#94a3b8" />
    {/* Narrow road through middle */}
    <Rect x={80} y={70} width={W-160} height={80} fill={ROAD} />
    <Line x1={W/2} y1={70} x2={W/2} y2={150} stroke={PAINT} strokeWidth={1.5} strokeDasharray="4 4" />
    {/* Climbing car (right side, has priority) */}
    <Car x={130} y={130} color="#16a34a" rot={0} label="↑" />
    {/* Descending car (must yield) */}
    <Car x={195} y={90} color="#dc2626" rot={180} label="↓" />
    {/* Yield arrow on descender */}
    <Polygon points="195,80 200,75 205,80 200,68" fill="#dc2626" opacity={0.7} />
    <Banner x={W/2} y={22} w={200} text={`⛰️ ${L('narrow_yield')}`} color="#16a34a" />
  </Svg>
);

export const Sc_ComplexRoundabout4 = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#e0f2fe" />
    <Circle cx={160} cy={100} r={75} fill={ROAD} />
    {/* 4 lane rings */}
    <Circle cx={160} cy={100} r={62} fill="none" stroke="#fff" strokeWidth={1} strokeDasharray="5 4" />
    <Circle cx={160} cy={100} r={49} fill="none" stroke="#fff" strokeWidth={1} strokeDasharray="5 4" />
    <Circle cx={160} cy={100} r={36} fill="none" stroke="#fff" strokeWidth={1} strokeDasharray="5 4" />
    <Circle cx={160} cy={100} r={22} fill="#84cc16" opacity={0.7} />
    {/* 4 approach roads */}
    {[
      { x: 150, y: 0, w: 20, h: 25 },
      { x: 295, y: 90, w: 25, h: 20 },
      { x: 150, y: 175, w: 20, h: 25 },
      { x: 0, y: 90, w: 25, h: 20 },
    ].map((r, i) => <Rect key={i} {...r} fill={ROAD} />)}
    {/* Cars at each entry */}
    <Car x={160} y={185} color="#2563eb" rot={0} label="ME" />
    <Car x={310} y={100} color="#dc2626" rot={-90} />
    <Car x={160} y={15} color="#16a34a" rot={180} />
    <Car x={15} y={100} color="#fbbf24" rot={90} />
    {/* Inner vehicle */}
    <Car x={160} y={62} color="#8b5cf6" rot={75} />
    <Banner x={W/2} y={185} w={200} text={`🔄 ${L('complex_roundabout')}`} color="#0891b2" />
  </Svg>
);

export const Sc_MotorwayMerge = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#dbeafe" />
    {/* Main motorway 2 lanes */}
    <Rect x={0} y={70} width={W} height={70} fill={ROAD} />
    <Line x1={0} y1={105} x2={W} y2={105} stroke="#fff" strokeWidth={2} strokeDasharray="14 8" />
    {/* Acceleration lane joining */}
    <Path d={`M 0 165 L 120 145 L 250 145 L 280 140`} fill={ROAD} stroke="none" />
    <Path d={`M 0 165 L 120 145 L 250 145`} fill="none" stroke="#fff" strokeWidth={2} strokeDasharray="14 8" />
    {/* Merging car */}
    <Car x={150} y={148} color="#2563eb" rot={80} label="ME" />
    {/* Main lane car (priority) */}
    <Car x={70} y={120} color="#16a34a" rot={90} label="1°" />
    {/* Trajectory */}
    <Path d="M 165 144 Q 230 140 280 122" stroke="#2563eb" strokeWidth={2} fill="none" strokeDasharray="3 3" markerEnd="url(#arrow)" />
    <Banner x={W/2} y={20} w={200} text={`🛣️ ${L('merge_yield')}`} color="#16a34a" />
  </Svg>
);

export const Sc_MotorcyclistOvertake = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#e0f2fe" />
    <Rect x={0} y={70} width={W} height={70} fill={ROAD} />
    <Line x1={0} y1={105} x2={W} y2={105} stroke="#fff" strokeWidth={2} strokeDasharray="14 8" />
    {/* Motorbike on right */}
    <G transform="translate(120,125)">
      <Circle cx={-6} cy={0} r={6} stroke="#0f172a" strokeWidth={1.5} fill="#fff" />
      <Circle cx={6} cy={0} r={6} stroke="#0f172a" strokeWidth={1.5} fill="#fff" />
      <Line x1={-6} y1={0} x2={6} y2={0} stroke="#0f172a" strokeWidth={2} />
      <Circle cx={0} cy={-7} r={3} fill="#dc2626" />
    </G>
    {/* Our overtaking car */}
    <Car x={70} y={88} color="#2563eb" rot={90} label="ME" />
    {/* 1.5 m label */}
    <Line x1={108} y1={125} x2={108} y2={95} stroke="#fbbf24" strokeWidth={1.5} strokeDasharray="2 2" />
    <SvgText x={94} y={112} fontSize={11} fontWeight="900" fill="#fbbf24">1,5 m</SvgText>
    <Path d="M 85 88 L 200 88" stroke="#2563eb" strokeWidth={2.5} fill="none" markerEnd="url(#arrow)" />
    <Banner x={W/2} y={20} w={210} text={`🏍️ ${L('moto_safe_overtake')}`} color="#dc2626" />
  </Svg>
);

export const Sc_TouristBeachTraffic = () => (
  <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Rect width={W} height={H} fill="#fef3c7" />
    {/* Sea on right */}
    <Rect x={W-60} y={0} width={60} height={H} fill="#3b82f6" opacity={0.6} />
    <Rect x={W-60} y={0} width={60} height={H} fill="#fff" opacity={0.15} />
    {/* Palm */}
    <SvgText x={W-30} y={50} fontSize={26} textAnchor="middle">🌴</SvgText>
    {/* Road */}
    <Rect x={0} y={80} width={W-60} height={50} fill={ROAD} />
    <Line x1={0} y1={105} x2={W-60} y2={105} stroke={PAINT} strokeWidth={2} strokeDasharray="10 6" />
    {/* Many cars (slow, congested) */}
    <Car x={60} y={105} color="#2563eb" rot={90} />
    <Car x={120} y={105} color="#dc2626" rot={90} />
    <Car x={180} y={105} color="#16a34a" rot={90} />
    {/* Pedestrians crossing */}
    <Pedestrian x={150} y={110} color="#0f172a" />
    <Pedestrian x={155} y={115} color="#dc2626" />
    {/* Speed limit 30 */}
    <G transform={`translate(8,8)`}><SignSpeedLimit size={36} limit={30} /></G>
    <Banner x={W/2} y={185} w={210} text={`🏖️ ${L('beach_caution')}`} color="#fbbf24" />
  </Svg>
);

// ── Registry ───────────────────────────────────────────────────────────────
export const SCENARIOS: Record<string, React.FC> = {
  'roundabout-inner-exit': Sc_RoundaboutInnerExit,
  'roundabout-entry': Sc_RoundaboutEntry,
  'stop-junction': Sc_StopJunction,
  'cyclist-overtake': Sc_CyclistOvertake,
  'priority-right': Sc_PriorityRight,
  'night-oncoming': Sc_NightOncoming,
  'wet-distance': Sc_WetDistance,
  'breakdown-shoulder': Sc_BreakdownShoulder,
  'pedestrian-crossing': Sc_PedestrianCrossing,
  'tunnel-entry': Sc_TunnelEntry,
  'mountain-descent': Sc_MountainDescent,
  'alcohol-limits': Sc_AlcoholLimits,
  'highway-lanes': Sc_HighwayLanes,
  'parking-distance': Sc_ParkingDistance,
  // v3.8 additional
  'fog-driving': Sc_FogDriving,
  'emergency-vehicle': Sc_EmergencyVehicle,
  'low-emission-zone': Sc_LowEmissionZone,
  'school-zone': Sc_SchoolZone,
  'level-crossing': Sc_LevelCrossing,
  'narrow-road': Sc_NarrowRoad,
  'complex-roundabout': Sc_ComplexRoundabout4,
  'motorway-merge': Sc_MotorwayMerge,
  'moto-overtake': Sc_MotorcyclistOvertake,
  'tourist-beach': Sc_TouristBeachTraffic,
};

// Map question.id → scenario key. ~80 questions get a custom scenario.
export const QUESTION_SCENARIO_MAP: Record<number, string> = {
  // Priority / intersections
  101: 'priority-right', 502: 'priority-right', 504: 'priority-right',
  411: 'priority-right', 506: 'priority-right', 510: 'priority-right',
  125: 'stop-junction', 503: 'stop-junction', 507: 'stop-junction',
  509: 'stop-junction',
  // Roundabouts
  102: 'roundabout-inner-exit', 116: 'roundabout-inner-exit',
  111: 'roundabout-entry', 127: 'roundabout-entry', 508: 'roundabout-entry',
  // Cyclist
  108: 'cyclist-overtake', 402: 'cyclist-overtake', 429: 'cyclist-overtake',
  418: 'cyclist-overtake', 542: 'cyclist-overtake',
  // Pedestrian
  415: 'pedestrian-crossing', 505: 'pedestrian-crossing', 517: 'pedestrian-crossing',
  // Lights / night
  105: 'tunnel-entry', 114: 'night-oncoming', 311: 'tunnel-entry',
  312: 'tunnel-entry', 313: 'tunnel-entry', 314: 'tunnel-entry', 315: 'tunnel-entry',
  529: 'night-oncoming', 531: 'night-oncoming',
  // Wet / distance
  110: 'wet-distance', 540: 'wet-distance', 541: 'wet-distance', 118: 'wet-distance',
  // Breakdown / safety
  307: 'breakdown-shoulder', 308: 'breakdown-shoulder', 309: 'breakdown-shoulder',
  310: 'breakdown-shoulder', 119: 'breakdown-shoulder', 425: 'breakdown-shoulder',
  434: 'breakdown-shoulder', 545: 'breakdown-shoulder',
  // Mountain
  316: 'mountain-descent', 317: 'mountain-descent', 318: 'mountain-descent',
  319: 'mountain-descent', 320: 'mountain-descent',
  // Alcohol
  106: 'alcohol-limits', 120: 'alcohol-limits', 401: 'alcohol-limits',
  536: 'alcohol-limits', 537: 'alcohol-limits', 539: 'alcohol-limits',
  // Highway
  103: 'highway-lanes', 109: 'highway-lanes', 115: 'highway-lanes',
  123: 'highway-lanes', 522: 'highway-lanes', 543: 'highway-lanes', 544: 'highway-lanes',
  // Parking
  117: 'parking-distance', 524: 'parking-distance', 525: 'parking-distance',
  526: 'parking-distance', 527: 'parking-distance',
  // v3.8 — fog/weather, school, level crossing, multi-lane, merge, motorbike, beach
  528: 'fog-driving',
  // School zone
  523: 'school-zone',
  // Emergency vehicle
  111: 'emergency-vehicle', 115: 'emergency-vehicle', 504: 'emergency-vehicle',
  // Motorway merge
  508: 'motorway-merge',
  // Complex roundabout (multi-lane)
  102: 'complex-roundabout',
  // Narrow mountain road
  317: 'narrow-road',
  // Beach / tourist
  519: 'tourist-beach', 520: 'tourist-beach',
  // Motorcyclist overtake
  543: 'moto-overtake',
};
