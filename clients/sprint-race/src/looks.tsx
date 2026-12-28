import { Circle, Ellipse, G, Path, Polygon, Rect } from 'react-native-svg';

import { INK } from './constants';
import type { GlassesId, HatId, Look } from './look-ids';

export { EMPTY_LOOK, GLASSES_IDS, HAT_IDS, LOOK_COLORS, getLook } from './look-ids';
export type { GlassesId, HatId, Look } from './look-ids';

const HAT_BLUE = '#3B7DDD';
const HAT_BLUE_DARK = '#2F66B8';
const GOLD = '#F5C542';
const PINK = '#F0508A';

const getHeartPath = (cx: number, cy: number): string =>
  `M${cx} ${cy + 5} C${cx - 10} ${cy - 2} ${cx - 5} ${cy - 10} ${cx} ${cy - 4} C${cx + 5} ${cy - 10} ${cx + 10} ${cy - 2} ${cx} ${cy + 5} Z`;

const HATS: Record<HatId, () => React.JSX.Element> = {
  cap: () => (
    <G>
      <Path d="M29 38 C29 14 71 14 71 38 Z" fill={HAT_BLUE} />
      <Path d="M64 35 L88 38 C88 41 86 42 82 42 L64 40 Z" fill={HAT_BLUE_DARK} />
      <Circle cx={50} cy={18} r={2.5} fill={HAT_BLUE_DARK} />
    </G>
  ),
  crown: () => (
    <G>
      <Polygon points="33,36 33,17 42,26 50,12 58,26 67,17 67,36" fill={GOLD} />
      <Circle cx={50} cy={30} r={3} fill="#E8553B" />
      <Circle cx={40} cy={32} r={2.2} fill="#4A90E2" />
      <Circle cx={60} cy={32} r={2.2} fill="#4A90E2" />
    </G>
  ),
  party: () => (
    <G>
      <Polygon points="38,36 50,4 62,36" fill="#8E6CEF" />
      <Path d="M41 28 L59 28 M45 18 L55 18" stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" />
      <Circle cx={50} cy={5} r={4.5} fill={GOLD} />
    </G>
  ),
  beanie: () => (
    <G>
      <Path d="M30 38 C30 14 70 14 70 38 Z" fill="#34A06B" />
      <Rect x={28} y={32} width={44} height={9} rx={4.5} fill="#2B8558" />
      <Circle cx={50} cy={13} r={6} fill="#F2F2F7" />
    </G>
  ),
  bow: () => (
    <G>
      <Polygon points="56,24 70,31 56,38" fill="#F07FB0" />
      <Polygon points="84,24 70,31 84,38" fill="#F07FB0" />
      <Circle cx={70} cy={31} r={3.5} fill="#E0559A" />
    </G>
  ),
  headphones: () => (
    <G>
      <Path d="M26 56 C26 24 74 24 74 56" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <Rect x={19} y={47} width={13} height={20} rx={5} fill="#E8553B" />
      <Rect x={68} y={47} width={13} height={20} rx={5} fill="#E8553B" />
    </G>
  ),
};

const GLASSES: Record<GlassesId, () => React.JSX.Element> = {
  round: () => (
    <G fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round">
      <Circle cx={40} cy={56} r={8} />
      <Circle cx={60} cy={56} r={8} />
      <Path d="M48 55 L52 55" />
    </G>
  ),
  sun: () => (
    <G>
      <Ellipse cx={40} cy={56} rx={8.5} ry={7} fill={INK} />
      <Ellipse cx={60} cy={56} rx={8.5} ry={7} fill={INK} />
      <Path d="M48 55 L52 55" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
      <Path d="M36 53 L39 52 M56 53 L59 52" stroke="#FFFFFF" strokeWidth={1.5} strokeLinecap="round" />
    </G>
  ),
  heart: () => (
    <G>
      <Path d={getHeartPath(40, 56)} fill={PINK} />
      <Path d={getHeartPath(60, 56)} fill={PINK} />
      <Path d="M48 54 L52 54" stroke={PINK} strokeWidth={2} strokeLinecap="round" />
    </G>
  ),
  star: () => (
    <G>
      <Polygon points="40,47 42.4,53 48.5,53.2 43.7,57 45.3,63 40,59.5 34.7,63 36.3,57 31.5,53.2 37.6,53" fill={GOLD} />
      <Polygon points="60,47 62.4,53 68.5,53.2 63.7,57 65.3,63 60,59.5 54.7,63 56.3,57 51.5,53.2 57.6,53" fill={GOLD} />
    </G>
  ),
  goggles: () => (
    <G>
      <Path d="M24 54 L32 54 M68 54 L76 54" stroke={HAT_BLUE} strokeWidth={4} strokeLinecap="round" />
      <Rect x={29} y={47} width={42} height={16} rx={8} fill="#7FD3F7" />
      <Rect x={31} y={49} width={38} height={12} rx={6} fill="#BDEBFF" />
      <Path d="M50 49 L50 61" stroke="#7FD3F7" strokeWidth={2} />
    </G>
  ),
};

type LookLayerProps = { look: Look };

export const LookLayer = ({ look }: LookLayerProps) => {
  const Glasses = look.glassesId ? GLASSES[look.glassesId] : null;
  const Hat = look.hatId ? HATS[look.hatId] : null;
  return (
    <G>
      {Glasses ? <Glasses /> : null}
      {Hat ? <Hat /> : null}
    </G>
  );
};
