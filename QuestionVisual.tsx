// Topic-specific SVG scenes that match each DGT question category.
// Replaces meaningless single emoji with a recognizable driving scenario.
import React from 'react';
import Svg, { Circle, Rect, Line, Polygon, Path, G, Text as SvgText, Defs, LinearGradient, Stop } from 'react-native-svg';
import { Category } from '@/src/data/questions';
import { SCENARIOS, QUESTION_SCENARIO_MAP } from './QuestionScenarios';

const W = 320, H = 180;

const Road = ({ horizontal = true }: { horizontal?: boolean }) =>
  horizontal ? (
    <>
      <Rect x={0} y={70} width={W} height={40} fill="#475569" />
      <Line x1={0} y1={90} x2={W} y2={90} stroke="#facc15" strokeWidth={2} strokeDasharray="14 10" />
    </>
  ) : (
    <>
      <Rect x={140} y={0} width={40} height={H} fill="#475569" />
      <Line x1={160} y1={0} x2={160} y2={H} stroke="#facc15" strokeWidth={2} strokeDasharray="14 10" />
    </>
  );

const Car = ({ x, y, color = '#2563eb', rot = 0, label = '' }: any) => (
  <G transform={`translate(${x},${y}) rotate(${rot})`}>
    <Rect x={-10} y={-16} width={20} height={32} rx={4} fill={color} />
    <Rect x={-8} y={-12} width={16} height={9} rx={2} fill="#fff" opacity={0.8} />
    <Rect x={-8} y={3} width={16} height={8} rx={2} fill="#fff" opacity={0.5} />
    {label && <SvgText x={0} y={3} fontSize={11} fontWeight="900" textAnchor="middle" fill="#fff">{label}</SvgText>}
  </G>
);

const Sign = ({ x, y, type, label }: any) => {
  if (type === 'stop') return (
    <G transform={`translate(${x},${y})`}>
      <Polygon points="-22,-8 -8,-22 8,-22 22,-8 22,8 8,22 -8,22 -22,8" fill="#dc2626" stroke="#fff" strokeWidth={3} />
      <SvgText x={0} y={5} fontSize={11} fontWeight="900" textAnchor="middle" fill="#fff">STOP</SvgText>
    </G>
  );
  if (type === 'yield') return (
    <G transform={`translate(${x},${y})`}>
      <Polygon points="0,-22 22,18 -22,18" fill="#fff" stroke="#dc2626" strokeWidth={3} />
    </G>
  );
  if (type === 'priority') return (
    <G transform={`translate(${x},${y})`}>
      <Polygon points="0,-22 22,0 0,22 -22,0" fill="#facc15" stroke="#1e293b" strokeWidth={2} />
    </G>
  );
  if (type === 'circle-red') return (
    <G transform={`translate(${x},${y})`}>
      <Circle r={22} fill="#fff" stroke="#dc2626" strokeWidth={5} />
      {label && <SvgText x={0} y={5} fontSize={13} fontWeight="900" textAnchor="middle" fill="#dc2626">{label}</SvgText>}
    </G>
  );
  if (type === 'circle-blue') return (
    <G transform={`translate(${x},${y})`}>
      <Circle r={22} fill="#2563eb" />
      {label && <SvgText x={0} y={5} fontSize={13} fontWeight="900" textAnchor="middle" fill="#fff">{label}</SvgText>}
    </G>
  );
  return null;
};

// ─── Scene per category
const Scenes: Record<Category, React.FC<{ emoji?: string }>> = {
  intersections: () => (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#e0f2fe" />
      <Road />
      <Road horizontal={false} />
      <Sign x={210} y={50} type="stop" />
      <Car x={80} y={90} color="#2563eb" rot={90} label="A" />
      <Car x={160} y={40} color="#ef4444" rot={180} label="B" />
    </Svg>
  ),
  roundabouts: () => (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#e0f2fe" />
      <Road />
      <Road horizontal={false} />
      <Circle cx={160} cy={90} r={48} fill="#475569" />
      <Circle cx={160} cy={90} r={24} fill="#16a34a" />
      <Polygon points="160,52 168,62 152,62" fill="#fff" />
      <Polygon points="198,90 188,98 188,82" fill="#fff" />
      <Polygon points="160,128 152,118 168,118" fill="#fff" />
      <Polygon points="122,90 132,82 132,98" fill="#fff" />
      <Car x={80} y={90} color="#2563eb" rot={90} label="A" />
      <Car x={195} y={62} color="#8b5cf6" rot={180} label="B" />
    </Svg>
  ),
  signs: () => (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#f0fdf4" />
      <Road />
      <Sign x={60} y={40} type="stop" />
      <Sign x={130} y={40} type="yield" />
      <Sign x={200} y={40} type="priority" />
      <Sign x={270} y={40} type="circle-red" label="50" />
    </Svg>
  ),
  speed: () => (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#fef3c7" />
      <Road />
      <Sign x={70} y={40} type="circle-red" label="50" />
      <Sign x={250} y={40} type="circle-red" label="90" />
      <Car x={160} y={90} color="#f59e0b" rot={90} />
      <Path d="M155,75 L185,75 L195,80 L185,85 L155,85 Z" fill="#1e293b" opacity={0.5} />
    </Svg>
  ),
  parking: () => (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#e0f2fe" />
      <Rect x={0} y={70} width={W} height={50} fill="#475569" />
      {/* Parking slots */}
      <Line x1={40} y1={120} x2={40} y2={160} stroke="#fff" strokeWidth={3} />
      <Line x1={100} y1={120} x2={100} y2={160} stroke="#fff" strokeWidth={3} />
      <Line x1={160} y1={120} x2={160} y2={160} stroke="#fff" strokeWidth={3} />
      <Line x1={220} y1={120} x2={220} y2={160} stroke="#fff" strokeWidth={3} />
      <Line x1={280} y1={120} x2={280} y2={160} stroke="#fff" strokeWidth={3} />
      <Rect x={0} y={120} width={W} height={2} fill="#fff" />
      <Car x={70} y={140} color="#2563eb" />
      <Car x={130} y={140} color="#ef4444" />
      <Sign x={250} y={140} type="circle-red" label="P" />
    </Svg>
  ),
  lights: () => (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Defs><LinearGradient id="night" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#0f172a" /><Stop offset="1" stopColor="#1e3a8a" /></LinearGradient></Defs>
      <Rect width={W} height={H} fill="url(#night)" />
      <Road />
      {/* Headlight cones */}
      <Path d="M180,90 L260,70 L260,110 Z" fill="#fef08a" opacity={0.55} />
      <Car x={160} y={90} color="#2563eb" rot={90} />
      {/* Moon */}
      <Circle cx={40} cy={30} r={10} fill="#facc15" />
    </Svg>
  ),
  emergencies: () => (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#fee2e2" />
      <Road />
      <Car x={80} y={90} color="#dc2626" rot={90} label="🚑" />
      <Circle cx={80} cy={80} r={4} fill="#facc15" />
      {/* Cones */}
      <Polygon points="200,100 210,90 220,100 220,105 200,105" fill="#f59e0b" stroke="#fff" strokeWidth={1} />
      <Polygon points="240,100 250,90 260,100 260,105 240,105" fill="#f59e0b" stroke="#fff" strokeWidth={1} />
      <Polygon points="280,100 290,90 300,100 300,105 280,105" fill="#f59e0b" stroke="#fff" strokeWidth={1} />
    </Svg>
  ),
  alcohol: () => (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#fef2f2" />
      <Road />
      {/* Glass */}
      <Path d="M140,30 L180,30 L175,75 L145,75 Z" fill="#fbbf24" stroke="#1e293b" strokeWidth={2} />
      <Path d="M145,55 L175,55" stroke="#fff" strokeWidth={2} />
      {/* Crossed circle */}
      <Circle cx={160} cy={50} r={48} fill="none" stroke="#dc2626" strokeWidth={6} />
      <Line x1={125} y1={15} x2={195} y2={85} stroke="#dc2626" strokeWidth={6} />
    </Svg>
  ),
  priorities: () => (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#e0f2fe" />
      <Road />
      <Road horizontal={false} />
      <Car x={70} y={90} color="#16a34a" rot={90} label="1" />
      <Car x={160} y={40} color="#f59e0b" rot={180} label="2" />
      <Car x={250} y={90} color="#dc2626" rot={-90} label="3" />
    </Svg>
  ),
  distance: () => (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#e0f2fe" />
      <Road />
      <Car x={70} y={90} color="#2563eb" rot={90} />
      <Car x={170} y={90} color="#ef4444" rot={90} />
      <Path d="M90,140 L150,140" stroke="#1e293b" strokeWidth={2} />
      <Polygon points="90,140 96,136 96,144" fill="#1e293b" />
      <Polygon points="150,140 144,136 144,144" fill="#1e293b" />
      <SvgText x={120} y={158} fontSize={13} fontWeight="800" textAnchor="middle" fill="#0f172a">2 seg</SvgText>
    </Svg>
  ),
  motorway: () => (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#dbeafe" />
      <Rect x={0} y={50} width={W} height={80} fill="#475569" />
      <Line x1={0} y1={70} x2={W} y2={70} stroke="#fff" strokeWidth={2} strokeDasharray="14 8" />
      <Line x1={0} y1={90} x2={W} y2={90} stroke="#facc15" strokeWidth={2} />
      <Line x1={0} y1={110} x2={W} y2={110} stroke="#fff" strokeWidth={2} strokeDasharray="14 8" />
      <Car x={70} y={80} color="#2563eb" rot={90} />
      <Car x={170} y={100} color="#ef4444" rot={90} />
      <Car x={260} y={120} color="#16a34a" rot={90} />
      <Rect x={5} y={5} width={70} height={30} rx={4} fill="#16a34a" />
      <SvgText x={40} y={25} fontSize={13} fontWeight="900" textAnchor="middle" fill="#fff">AP-7</SvgText>
    </Svg>
  ),
  eco: () => (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#dcfce7" />
      <Road />
      <Car x={160} y={90} color="#16a34a" rot={90} />
      <Path d="M40,60 Q50,40 60,60 Q70,40 80,60 Q90,40 100,60" stroke="#16a34a" strokeWidth={2} fill="none" />
      <SvgText x={220} y={45} fontSize={26} textAnchor="middle">🌱</SvgText>
    </Svg>
  ),
  legal: () => (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#f1f5f9" />
      <Rect x={60} y={30} width={90} height={120} rx={6} fill="#fff" stroke="#475569" strokeWidth={2} />
      <Line x1={70} y1={50} x2={140} y2={50} stroke="#475569" strokeWidth={2} />
      <Line x1={70} y1={65} x2={140} y2={65} stroke="#94a3b8" strokeWidth={1.5} />
      <Line x1={70} y1={80} x2={140} y2={80} stroke="#94a3b8" strokeWidth={1.5} />
      <Line x1={70} y1={95} x2={140} y2={95} stroke="#94a3b8" strokeWidth={1.5} />
      <Rect x={170} y={50} width={90} height={70} rx={6} fill="#2563eb" />
      <SvgText x={215} y={75} fontSize={11} fontWeight="900" textAnchor="middle" fill="#fff">CARNET</SvgText>
      <SvgText x={215} y={95} fontSize={11} fontWeight="900" textAnchor="middle" fill="#fff">DE</SvgText>
      <SvgText x={215} y={113} fontSize={13} fontWeight="900" textAnchor="middle" fill="#facc15">B</SvgText>
    </Svg>
  ),
  safety: () => (
    // Special situations: car + trailer + warning triangles on shoulder
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#fef3c7" />
      <Rect x={0} y={90} width={W} height={50} fill="#475569" />
      <Line x1={0} y1={115} x2={W} y2={115} stroke="#facc15" strokeWidth={2} strokeDasharray="14 10" />
      {/* Shoulder */}
      <Rect x={0} y={140} width={W} height={20} fill="#94a3b8" />
      {/* Broken-down car + hazards */}
      <Car x={120} y={110} color="#ef4444" rot={90} />
      <Circle cx={108} cy={102} r={3} fill="#facc15" />
      <Circle cx={108} cy={118} r={3} fill="#facc15" />
      {/* Reflective triangle */}
      <Polygon points="200,128 210,108 220,128" fill="#fff" stroke="#dc2626" strokeWidth={2} />
      <SvgText x={210} y={144} fontSize={9} fontWeight="800" textAnchor="middle" fill="#dc2626">50 m</SvgText>
      {/* Person with vest */}
      <Circle cx={155} cy={132} r={4} fill="#fde047" stroke="#1e293b" strokeWidth={1.5} />
      <Rect x={152} y={135} width={6} height={10} fill="#fde047" stroke="#1e293b" strokeWidth={0.5} />
      {/* SOS sign */}
      <Rect x={5} y={5} width={90} height={32} rx={4} fill="#dc2626" />
      <SvgText x={50} y={26} fontSize={14} fontWeight="900" textAnchor="middle" fill="#fff">🆘 112</SvgText>
    </Svg>
  ),
  difficult: () => (
    // Difficult: multiple decision points + question mark to convey trap logic
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#fce7f3" />
      {/* Cross intersection */}
      <Rect x={0} y={70} width={W} height={40} fill="#475569" />
      <Rect x={140} y={0} width={40} height={H} fill="#475569" />
      <Line x1={0} y1={90} x2={130} y2={90} stroke="#facc15" strokeWidth={2} strokeDasharray="10 8" />
      <Line x1={190} y1={90} x2={W} y2={90} stroke="#facc15" strokeWidth={2} strokeDasharray="10 8" />
      <Line x1={160} y1={0} x2={160} y2={60} stroke="#facc15" strokeWidth={2} strokeDasharray="10 8" />
      <Line x1={160} y1={120} x2={160} y2={H} stroke="#facc15" strokeWidth={2} strokeDasharray="10 8" />
      {/* Cars from 3 directions with question marks */}
      <Car x={60} y={90} color="#2563eb" rot={90} />
      <Car x={160} y={40} color="#ef4444" rot={180} />
      <Car x={260} y={90} color="#16a34a" rot={-90} />
      {/* Directional arrows showing each wants to go */}
      <Polygon points="85,82 95,82 95,76 105,90 95,104 95,98 85,98" fill="#1e3a8a" opacity={0.7} />
      <Polygon points="158,55 158,65 152,65 166,75 180,65 174,65 174,55" fill="#7f1d1d" opacity={0.7} />
      <Polygon points="245,82 235,82 235,76 225,90 235,104 235,98 245,98" fill="#14532d" opacity={0.7} />
      {/* Big question mark center */}
      <Circle cx={160} cy={90} r={14} fill="#be123c" />
      <SvgText x={160} y={97} fontSize={18} fontWeight="900" textAnchor="middle" fill="#fff">?</SvgText>
    </Svg>
  ),
};

interface Props { cat: Category; questionId?: number; }
export default function QuestionVisual({ cat, questionId }: Props) {
  // First try a per-question scenario (richer, context-specific diagram)
  if (questionId !== undefined) {
    const key = QUESTION_SCENARIO_MAP[questionId];
    if (key && SCENARIOS[key]) {
      const Scene = SCENARIOS[key];
      return <Scene />;
    }
  }
  // Fall back to category visual
  const Scene = Scenes[cat] || Scenes.signs;
  return <Scene />;
}
