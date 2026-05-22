// Real Spanish DGT sign SVGs — modeled faithfully on the official R-series (prohibition),
// P-series (warning), R-300 series (priority/restriction), and S-series (info) signs.
// Inline React components so there's zero network/bundle overhead.
// Reference: DGT Catálogo de Señales Verticales 2020-2024.
import React from 'react';
import Svg, { Circle, Rect, Polygon, Line, Path, G, Text as SvgText, Defs, ClipPath } from 'react-native-svg';

type SignProps = { size?: number };
const def = 64;

// ── Geometry helpers ───────────────────────────────────────────────────────
// PROHIBITION (R-1xx, R-3xx): red ring, white field, black symbol
const ProhRing = (s: number) => (
  <>
    <Circle cx={s/2} cy={s/2} r={s*0.48} fill="#ffffff" />
    <Circle cx={s/2} cy={s/2} r={s*0.48} stroke="#cc1f1a" strokeWidth={s*0.10} fill="none" />
  </>
);
// WARNING (P-xx): white field, red border, equilateral triangle, point up
const WarnTri = (s: number, children: React.ReactNode) => {
  const m = s*0.06, h = s - m*2;
  const pts = `${s/2},${m}  ${s-m},${s-m}  ${m},${s-m}`;
  return (<>
    <Polygon points={pts} fill="#ffffff" stroke="#cc1f1a" strokeWidth={s*0.08} strokeLinejoin="round" />
    {children}
  </>);
};
// OBLIGATION (R-4xx): blue circle with white symbol
const Obli = (s: number, children: React.ReactNode) => (<>
  <Circle cx={s/2} cy={s/2} r={s*0.48} fill="#0040a0" />
  <Circle cx={s/2} cy={s/2} r={s*0.48} stroke="#ffffff" strokeWidth={s*0.04} fill="none" />
  {children}
</>);
// INFO (S-xx): blue rectangle with white symbol
const Info = (s: number, children: React.ReactNode) => (<>
  <Rect x={s*0.05} y={s*0.05} width={s*0.9} height={s*0.9} rx={s*0.05} fill="#0040a0" />
  {children}
</>);
// PRIORITY (R-1, R-2): yellow diamond
const PriorityDiamond = (s: number, crossed: boolean = false) => {
  const c = s/2;
  return (<>
    <Polygon points={`${c},${s*0.08}  ${s*0.92},${c}  ${c},${s*0.92}  ${s*0.08},${c}`} fill="#ffffff" stroke="#000" strokeWidth={s*0.025} />
    <Polygon points={`${c},${s*0.18}  ${s*0.82},${c}  ${c},${s*0.82}  ${s*0.18},${c}`} fill="#fcd116" stroke="#fff" strokeWidth={s*0.015} />
    {crossed && <Line x1={s*0.15} y1={s*0.15} x2={s*0.85} y2={s*0.85} stroke="#000" strokeWidth={s*0.05} />}
  </>);
};

// ── Individual sign components ─────────────────────────────────────────────
// R-1: Yield / Ceda el paso
export const SignYield = ({ size = def }: SignProps) => {
  const s = size; const m = s*0.06; const pts = `${m},${m}  ${s-m},${m}  ${s/2},${s-m}`;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    <Polygon points={pts} fill="#fff" stroke="#cc1f1a" strokeWidth={s*0.10} strokeLinejoin="round" />
  </Svg>);
};
// R-2: STOP — octagonal red with white STOP
export const SignStop = ({ size = def }: SignProps) => {
  const s = size; const r = s*0.46; const c = s/2;
  const pts = Array.from({length:8}).map((_,i) => {
    const a = (-Math.PI/8) + i * (Math.PI/4);
    return `${(c + r*Math.cos(a)).toFixed(2)},${(c + r*Math.sin(a)).toFixed(2)}`;
  }).join(' ');
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    <Polygon points={pts} fill="#cc1f1a" stroke="#fff" strokeWidth={s*0.05} />
    <SvgText x={c} y={c + s*0.07} fontSize={s*0.30} fontWeight="900" textAnchor="middle" fill="#fff">STOP</SvgText>
  </Svg>);
};
// R-101: Entrada prohibida — red disc with white horizontal bar
export const SignNoEntry = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    <Circle cx={s/2} cy={s/2} r={s*0.46} fill="#cc1f1a" />
    <Rect x={s*0.18} y={s*0.44} width={s*0.64} height={s*0.12} fill="#fff" />
  </Svg>);
};
// R-301: Velocidad máxima (limit)
export const SignSpeedLimit = ({ size = def, limit = 50 }: SignProps & { limit?: number }) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {ProhRing(s)}
    <SvgText x={s/2} y={s*0.62} fontSize={s*0.42} fontWeight="900" textAnchor="middle" fill="#1a1a1a">{limit}</SvgText>
  </Svg>);
};
// R-302: Giro prohibido a la derecha
export const SignNoRightTurn = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {ProhRing(s)}
    <Path d={`M ${s*0.32} ${s*0.68} L ${s*0.32} ${s*0.50} Q ${s*0.32} ${s*0.40} ${s*0.42} ${s*0.40} L ${s*0.62} ${s*0.40}`}
      stroke="#1a1a1a" strokeWidth={s*0.06} fill="none" />
    <Polygon points={`${s*0.58},${s*0.32} ${s*0.72},${s*0.40} ${s*0.58},${s*0.48}`} fill="#1a1a1a" />
    <Line x1={s*0.14} y1={s*0.14} x2={s*0.86} y2={s*0.86} stroke="#cc1f1a" strokeWidth={s*0.08} />
  </Svg>);
};
// R-305: Adelantamiento prohibido — two cars, left one red
export const SignNoOvertake = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {ProhRing(s)}
    {/* right (black) car */}
    <Rect x={s*0.50} y={s*0.32} width={s*0.18} height={s*0.30} rx={s*0.02} fill="#1a1a1a" />
    <Rect x={s*0.52} y={s*0.36} width={s*0.14} height={s*0.10} rx={s*0.01} fill="#fff" />
    {/* left (red) car */}
    <Rect x={s*0.30} y={s*0.42} width={s*0.18} height={s*0.30} rx={s*0.02} fill="#cc1f1a" />
    <Rect x={s*0.32} y={s*0.46} width={s*0.14} height={s*0.10} rx={s*0.01} fill="#fff" />
  </Svg>);
};
// R-307: Estacionamiento prohibido
export const SignNoParking = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    <Circle cx={s/2} cy={s/2} r={s*0.46} fill="#0040a0" />
    <Circle cx={s/2} cy={s/2} r={s*0.46} stroke="#cc1f1a" strokeWidth={s*0.08} fill="none" />
    <Line x1={s*0.18} y1={s*0.82} x2={s*0.82} y2={s*0.18} stroke="#cc1f1a" strokeWidth={s*0.08} />
    <SvgText x={s/2} y={s*0.62} fontSize={s*0.42} fontWeight="900" textAnchor="middle" fill="#fff">P</SvgText>
  </Svg>);
};
// R-308: Parada y estacionamiento prohibidos (no stopping)
export const SignNoStopping = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    <Circle cx={s/2} cy={s/2} r={s*0.46} fill="#0040a0" />
    <Circle cx={s/2} cy={s/2} r={s*0.46} stroke="#cc1f1a" strokeWidth={s*0.08} fill="none" />
    <Line x1={s*0.18} y1={s*0.82} x2={s*0.82} y2={s*0.18} stroke="#cc1f1a" strokeWidth={s*0.08} />
    <Line x1={s*0.82} y1={s*0.82} x2={s*0.18} y2={s*0.18} stroke="#cc1f1a" strokeWidth={s*0.08} />
  </Svg>);
};
// R-400: Sentido obligatorio (mandatory direction)
export const SignMandatoryStraight = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {Obli(s,
      <G>
        <Line x1={s/2} y1={s*0.74} x2={s/2} y2={s*0.30} stroke="#fff" strokeWidth={s*0.08} />
        <Polygon points={`${s*0.36},${s*0.36} ${s/2},${s*0.20} ${s*0.64},${s*0.36}`} fill="#fff" />
      </G>
    )}
  </Svg>);
};
// R-402: Glorieta obligatoria (mandatory roundabout)
export const SignMandatoryRoundabout = ({ size = def }: SignProps) => {
  const s = size; const c = s/2; const r = s*0.22;
  // Three curved arrows in a circle
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {Obli(s,
      <G>
        <Circle cx={c} cy={c} r={r} stroke="#fff" strokeWidth={s*0.05} fill="none" strokeDasharray={`${s*0.20} ${s*0.06}`} />
        <Polygon points={`${c + r + s*0.02},${c - s*0.06} ${c + r + s*0.10},${c} ${c + r + s*0.02},${c + s*0.06}`} fill="#fff" />
      </G>
    )}
  </Svg>);
};
// P-1a: Curva peligrosa derecha
export const SignDangerCurveRight = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {WarnTri(s, <Path d={`M ${s*0.34} ${s*0.70} Q ${s*0.40} ${s*0.45} ${s*0.62} ${s*0.40} L ${s*0.62} ${s*0.32}`}
      stroke="#1a1a1a" strokeWidth={s*0.07} fill="none" strokeLinecap="round" />)}
    <Polygon points={`${s*0.54},${s*0.32} ${s*0.70},${s*0.32} ${s*0.62},${s*0.20}`} fill="#1a1a1a" />
  </Svg>);
};
// P-13a: Paso de peatones (warning, pedestrian crossing)
export const SignPedestrianWarn = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {WarnTri(s,
      <G fill="#1a1a1a">
        <Circle cx={s*0.42} cy={s*0.40} r={s*0.05} />
        <Rect x={s*0.40} y={s*0.46} width={s*0.05} height={s*0.16} />
        <Polygon points={`${s*0.45},${s*0.55} ${s*0.56},${s*0.50} ${s*0.58},${s*0.55} ${s*0.47},${s*0.62}`} />
        <Line x1={s*0.40} y1={s*0.62} x2={s*0.36} y2={s*0.74} stroke="#1a1a1a" strokeWidth={s*0.025} />
        <Line x1={s*0.46} y1={s*0.62} x2={s*0.52} y2={s*0.74} stroke="#1a1a1a" strokeWidth={s*0.025} />
        {/* zebra crossing stripes */}
        <Rect x={s*0.30} y={s*0.74} width={s*0.04} height={s*0.06} />
        <Rect x={s*0.36} y={s*0.74} width={s*0.04} height={s*0.06} />
        <Rect x={s*0.42} y={s*0.74} width={s*0.04} height={s*0.06} />
        <Rect x={s*0.48} y={s*0.74} width={s*0.04} height={s*0.06} />
        <Rect x={s*0.54} y={s*0.74} width={s*0.04} height={s*0.06} />
      </G>
    )}
  </Svg>);
};
// P-50: Peligro genérico (other danger)
export const SignDangerGeneric = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {WarnTri(s,
      <G fill="#1a1a1a">
        <Rect x={s*0.46} y={s*0.32} width={s*0.08} height={s*0.28} />
        <Circle cx={s/2} cy={s*0.68} r={s*0.05} />
      </G>
    )}
  </Svg>);
};
// P-22: Animales sueltos
export const SignAnimals = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {WarnTri(s, <SvgText x={s/2} y={s*0.70} fontSize={s*0.32} textAnchor="middle">🦌</SvgText>)}
  </Svg>);
};
// P-3: Semáforo
export const SignTrafficLightWarn = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {WarnTri(s,
      <G>
        <Rect x={s*0.42} y={s*0.30} width={s*0.16} height={s*0.36} rx={s*0.02} fill="#1a1a1a" />
        <Circle cx={s/2} cy={s*0.36} r={s*0.04} fill="#cc1f1a" />
        <Circle cx={s/2} cy={s*0.48} r={s*0.04} fill="#fcd116" />
        <Circle cx={s/2} cy={s*0.60} r={s*0.04} fill="#1aa54a" />
      </G>
    )}
  </Svg>);
};
// P-15a: Pavimento deslizante
export const SignSlippery = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {WarnTri(s,
      <G fill="#1a1a1a">
        <Rect x={s*0.36} y={s*0.40} width={s*0.16} height={s*0.10} rx={s*0.02} />
        <Path d={`M ${s*0.30} ${s*0.62} Q ${s*0.40} ${s*0.55} ${s*0.50} ${s*0.62} T ${s*0.70} ${s*0.62}`}
          stroke="#1a1a1a" strokeWidth={s*0.04} fill="none" />
      </G>
    )}
  </Svg>);
};
// P-18: Obras / Roadworks
export const SignRoadworks = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {WarnTri(s,
      <G fill="#1a1a1a">
        <Circle cx={s*0.42} cy={s*0.36} r={s*0.04} />
        <Rect x={s*0.40} y={s*0.40} width={s*0.05} height={s*0.16} />
        <Rect x={s*0.45} y={s*0.42} width={s*0.20} height={s*0.04} transform={`rotate(45 ${s*0.55} ${s*0.44})`} />
      </G>
    )}
  </Svg>);
};
// R-1 Calzada con prioridad (priority road) — yellow diamond
export const SignPriorityRoad = ({ size = def }: SignProps) => (
  <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>{PriorityDiamond(size)}</Svg>
);
// R-2 Fin de calzada con prioridad
export const SignEndPriorityRoad = ({ size = def }: SignProps) => (
  <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>{PriorityDiamond(size, true)}</Svg>
);
// S-13 Hospital
export const SignHospital = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {Info(s, <SvgText x={s/2} y={s*0.66} fontSize={s*0.46} fontWeight="900" textAnchor="middle" fill="#fff">H</SvgText>)}
  </Svg>);
};
// S-23 Estación de servicio
export const SignFuelStation = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {Info(s, <SvgText x={s/2} y={s*0.66} fontSize={s*0.36} textAnchor="middle">⛽</SvgText>)}
  </Svg>);
};
// S-17 Estacionamiento
export const SignParking = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {Info(s, <SvgText x={s/2} y={s*0.70} fontSize={s*0.50} fontWeight="900" textAnchor="middle" fill="#fff">P</SvgText>)}
  </Svg>);
};
// R-101 No horn (no acoustic signals)
export const SignNoHorn = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {ProhRing(s)}
    <SvgText x={s/2} y={s*0.68} fontSize={s*0.40} textAnchor="middle">📯</SvgText>
    <Line x1={s*0.14} y1={s*0.14} x2={s*0.86} y2={s*0.86} stroke="#cc1f1a" strokeWidth={s*0.08} />
  </Svg>);
};
// R-301 End of speed limit (white circle, diagonal stripe, number)
export const SignEndSpeedLimit = ({ size = def, limit = 50 }: SignProps & { limit?: number }) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    <Circle cx={s/2} cy={s/2} r={s*0.48} fill="#fff" stroke="#1a1a1a" strokeWidth={s*0.02} />
    <Line x1={s*0.18} y1={s*0.82} x2={s*0.82} y2={s*0.18} stroke="#1a1a1a" strokeWidth={s*0.06} />
    <SvgText x={s/2} y={s*0.62} fontSize={s*0.36} fontWeight="700" textAnchor="middle" fill="#888">{limit}</SvgText>
  </Svg>);
};
// P-14 Calzada estrecha (warning narrowing)
export const SignNarrowing = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {WarnTri(s,
      <Path d={`M ${s*0.34} ${s*0.72} L ${s*0.46} ${s*0.36} L ${s*0.54} ${s*0.36} L ${s*0.66} ${s*0.72} Z`}
        fill="none" stroke="#1a1a1a" strokeWidth={s*0.04} />
    )}
  </Svg>);
};

// ── v3.8 expanded catalog ──────────────────────────────────────────────────
// S-1a Motorway begins (green rect with white motorway pictogram)
export const SignMotorwayStart = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    <Rect x={s*0.05} y={s*0.05} width={s*0.9} height={s*0.9} rx={s*0.05} fill="#0a8a3a" />
    {/* Motorway pictogram: two diverging lanes */}
    <Path d={`M ${s*0.30} ${s*0.78} L ${s*0.36} ${s*0.30} L ${s*0.46} ${s*0.30} L ${s*0.40} ${s*0.78} Z`} fill="#fff" />
    <Path d={`M ${s*0.70} ${s*0.78} L ${s*0.64} ${s*0.30} L ${s*0.54} ${s*0.30} L ${s*0.60} ${s*0.78} Z`} fill="#fff" />
    {/* Bridge above */}
    <Rect x={s*0.30} y={s*0.20} width={s*0.40} height={s*0.06} fill="#fff" />
  </Svg>);
};
// S-2 Motorway ends — same but slashed
export const SignMotorwayEnd = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    <Rect x={s*0.05} y={s*0.05} width={s*0.9} height={s*0.9} rx={s*0.05} fill="#0a8a3a" />
    <Path d={`M ${s*0.30} ${s*0.78} L ${s*0.36} ${s*0.30} L ${s*0.46} ${s*0.30} L ${s*0.40} ${s*0.78} Z`} fill="#fff" opacity={0.7} />
    <Path d={`M ${s*0.70} ${s*0.78} L ${s*0.64} ${s*0.30} L ${s*0.54} ${s*0.30} L ${s*0.60} ${s*0.78} Z`} fill="#fff" opacity={0.7} />
    <Rect x={s*0.30} y={s*0.20} width={s*0.40} height={s*0.06} fill="#fff" opacity={0.7} />
    <Line x1={s*0.16} y1={s*0.84} x2={s*0.84} y2={s*0.16} stroke="#cc1f1a" strokeWidth={s*0.08} />
  </Svg>);
};
// R-303 No left turn
export const SignNoLeftTurn = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {ProhRing(s)}
    <Path d={`M ${s*0.68} ${s*0.68} L ${s*0.68} ${s*0.50} Q ${s*0.68} ${s*0.40} ${s*0.58} ${s*0.40} L ${s*0.38} ${s*0.40}`}
      stroke="#1a1a1a" strokeWidth={s*0.06} fill="none" />
    <Polygon points={`${s*0.42},${s*0.32} ${s*0.28},${s*0.40} ${s*0.42},${s*0.48}`} fill="#1a1a1a" />
    <Line x1={s*0.14} y1={s*0.14} x2={s*0.86} y2={s*0.86} stroke="#cc1f1a" strokeWidth={s*0.08} />
  </Svg>);
};
// R-304 No U-turn
export const SignNoUTurn = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {ProhRing(s)}
    <Path d={`M ${s*0.30} ${s*0.66} Q ${s*0.30} ${s*0.30} ${s*0.50} ${s*0.30} Q ${s*0.70} ${s*0.30} ${s*0.70} ${s*0.66}`}
      stroke="#1a1a1a" strokeWidth={s*0.06} fill="none" />
    <Polygon points={`${s*0.62},${s*0.66} ${s*0.78},${s*0.66} ${s*0.70},${s*0.80}`} fill="#1a1a1a" />
    <Line x1={s*0.14} y1={s*0.14} x2={s*0.86} y2={s*0.86} stroke="#cc1f1a" strokeWidth={s*0.08} />
  </Svg>);
};
// R-106 No trucks
export const SignNoTrucks = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {ProhRing(s)}
    <Rect x={s*0.30} y={s*0.42} width={s*0.30} height={s*0.22} fill="#1a1a1a" />
    <Rect x={s*0.58} y={s*0.50} width={s*0.14} height={s*0.14} fill="#1a1a1a" />
    <Circle cx={s*0.40} cy={s*0.66} r={s*0.04} fill="#1a1a1a" />
    <Circle cx={s*0.62} cy={s*0.66} r={s*0.04} fill="#1a1a1a" />
  </Svg>);
};
// R-104 No motorcycles
export const SignNoMotorcycles = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {ProhRing(s)}
    <Circle cx={s*0.36} cy={s*0.62} r={s*0.07} fill="#1a1a1a" />
    <Circle cx={s*0.62} cy={s*0.62} r={s*0.07} fill="#1a1a1a" />
    <Path d={`M ${s*0.36} ${s*0.62} L ${s*0.50} ${s*0.46} L ${s*0.62} ${s*0.62}`} stroke="#1a1a1a" strokeWidth={s*0.04} fill="none" />
  </Svg>);
};
// P-7 Level crossing with barrier
export const SignLevelCrossing = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {WarnTri(s,
      <G fill="#1a1a1a">
        <Rect x={s*0.32} y={s*0.50} width={s*0.36} height={s*0.04} />
        <Rect x={s*0.32} y={s*0.50} width={s*0.04} height={s*0.16} />
        <Rect x={s*0.64} y={s*0.50} width={s*0.04} height={s*0.16} />
        <Rect x={s*0.32} y={s*0.66} width={s*0.36} height={s*0.04} />
      </G>
    )}
  </Svg>);
};
// P-21 School / children warning
export const SignSchoolChildren = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {WarnTri(s, <SvgText x={s/2} y={s*0.66} fontSize={s*0.34} textAnchor="middle">🧒</SvgText>)}
  </Svg>);
};
// P-22 Cyclists warning
export const SignCyclistsWarn = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {WarnTri(s,
      <G fill="none" stroke="#1a1a1a" strokeWidth={s*0.025}>
        <Circle cx={s*0.40} cy={s*0.66} r={s*0.07} />
        <Circle cx={s*0.62} cy={s*0.66} r={s*0.07} />
        <Path d={`M ${s*0.40} ${s*0.66} L ${s*0.51} ${s*0.50} L ${s*0.62} ${s*0.66}`} />
        <Circle cx={s*0.55} cy={s*0.40} r={s*0.04} fill="#1a1a1a" />
      </G>
    )}
  </Svg>);
};
// P-15 Bumpy road
export const SignBumpyRoad = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {WarnTri(s,
      <Path d={`M ${s*0.28} ${s*0.62} Q ${s*0.36} ${s*0.50} ${s*0.44} ${s*0.62} Q ${s*0.52} ${s*0.74} ${s*0.60} ${s*0.62} Q ${s*0.68} ${s*0.50} ${s*0.74} ${s*0.62}`}
        stroke="#1a1a1a" strokeWidth={s*0.05} fill="none" />
    )}
  </Svg>);
};
// P-25 Falling rocks
export const SignFallingRocks = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {WarnTri(s, <SvgText x={s/2} y={s*0.68} fontSize={s*0.36} textAnchor="middle">🪨</SvgText>)}
  </Svg>);
};
// P-29 Side wind
export const SignSideWind = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {WarnTri(s, <SvgText x={s/2} y={s*0.68} fontSize={s*0.34} textAnchor="middle">💨</SvgText>)}
  </Svg>);
};
// R-502 End of no-overtaking
export const SignEndNoOvertake = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    <Circle cx={s/2} cy={s/2} r={s*0.48} fill="#fff" stroke="#1a1a1a" strokeWidth={s*0.02} />
    <Rect x={s*0.50} y={s*0.32} width={s*0.18} height={s*0.30} rx={s*0.02} fill="#888" />
    <Rect x={s*0.30} y={s*0.42} width={s*0.18} height={s*0.30} rx={s*0.02} fill="#aaa" />
    <Line x1={s*0.18} y1={s*0.82} x2={s*0.82} y2={s*0.18} stroke="#1a1a1a" strokeWidth={s*0.06} />
  </Svg>);
};
// R-500 End of all restrictions
export const SignEndAllRestrictions = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    <Circle cx={s/2} cy={s/2} r={s*0.48} fill="#fff" stroke="#1a1a1a" strokeWidth={s*0.02} />
    {[...Array(5)].map((_, i) => (
      <Line key={i} x1={s*0.20 + i*s*0.06} y1={s*0.85} x2={s*0.78 - (4-i)*s*0.06} y2={s*0.15} stroke="#1a1a1a" strokeWidth={s*0.025} />
    ))}
  </Svg>);
};
// S-19 Bus stop
export const SignBusStop = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    {Info(s, <SvgText x={s/2} y={s*0.68} fontSize={s*0.40} textAnchor="middle">🚌</SvgText>)}
  </Svg>);
};
// R-401a One-way (single arrow, mandatory direction, blue rect)
export const SignOneWay = ({ size = def }: SignProps) => {
  const s = size;
  return (<Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
    <Rect x={s*0.05} y={s*0.30} width={s*0.9} height={s*0.40} rx={s*0.04} fill="#0040a0" />
    <Polygon points={`${s*0.20},${s*0.50} ${s*0.65},${s*0.50} ${s*0.65},${s*0.40} ${s*0.85},${s*0.50} ${s*0.65},${s*0.60} ${s*0.65},${s*0.50}`} fill="#fff" />
  </Svg>);
};

// ── Mapping: sign id → component ───────────────────────────────────────────
export const SIGN_COMPONENTS: Record<string, React.FC<SignProps>> = {
  yield: SignYield,
  stop: SignStop,
  no_entry: SignNoEntry,
  speed_limit: SignSpeedLimit as any,
  no_right_turn: SignNoRightTurn,
  no_overtake: SignNoOvertake,
  no_parking: SignNoParking,
  no_stopping: SignNoStopping,
  mandatory_straight: SignMandatoryStraight,
  mandatory_roundabout: SignMandatoryRoundabout,
  danger_curve_right: SignDangerCurveRight,
  danger_generic: SignDangerGeneric,
  pedestrian_warn: SignPedestrianWarn,
  animals: SignAnimals,
  traffic_light_warn: SignTrafficLightWarn,
  slippery: SignSlippery,
  roadworks: SignRoadworks,
  priority_road: SignPriorityRoad,
  end_priority_road: SignEndPriorityRoad,
  hospital: SignHospital,
  fuel_station: SignFuelStation,
  parking: SignParking,
  no_horn: SignNoHorn,
  end_speed_limit: SignEndSpeedLimit as any,
  narrowing: SignNarrowing,
  // v3.8 expanded catalog
  motorway_start: SignMotorwayStart,
  motorway_end: SignMotorwayEnd,
  no_left_turn: SignNoLeftTurn,
  no_uturn: SignNoUTurn,
  no_trucks: SignNoTrucks,
  no_motorcycles: SignNoMotorcycles,
  level_crossing: SignLevelCrossing,
  children: SignSchoolChildren,
  cyclists_warn: SignCyclistsWarn,
  bumpy_road: SignBumpyRoad,
  falling_rocks: SignFallingRocks,
  side_wind: SignSideWind,
  end_overtake: SignEndNoOvertake,
  end_all_restrictions: SignEndAllRestrictions,
  bus_stop: SignBusStop,
  one_way: SignOneWay,
};
