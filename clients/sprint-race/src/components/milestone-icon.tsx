import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Polygon, Rect } from 'react-native-svg';

import { INK } from '../constants';
import type { MilestoneId } from '../milestones';
import { LockIcon } from './icons';

const LOCKED_OPACITY = 0.28;

const MILESTONE_TINTS: Record<MilestoneId, string> = {
  penguin: '#E9EEF3',
  mouse: '#EFEFF2',
  chicken: '#FBF1E2',
  squirrel: '#FBEDE4',
  elephant: '#ECEEF1',
  giraffe: '#FBF3DC',
  bolt: '#FFF4D6',
};

const Penguin = () => (
  <G>
    <Ellipse cx={50} cy={58} rx={24} ry={28} fill={INK} />
    <Ellipse cx={50} cy={64} rx={15} ry={20} fill="#FFFFFF" />
    <Circle cx={43} cy={46} r={3.2} fill="#FFFFFF" />
    <Circle cx={57} cy={46} r={3.2} fill="#FFFFFF" />
    <Circle cx={43} cy={46} r={1.6} fill={INK} />
    <Circle cx={57} cy={46} r={1.6} fill={INK} />
    <Polygon points="45,52 55,52 50,59" fill="#F2A541" />
  </G>
);

const Mouse = () => (
  <G>
    <Circle cx={31} cy={38} r={13} fill="#B9BAC2" />
    <Circle cx={69} cy={38} r={13} fill="#B9BAC2" />
    <Circle cx={31} cy={38} r={7} fill="#F2C4CC" />
    <Circle cx={69} cy={38} r={7} fill="#F2C4CC" />
    <Ellipse cx={50} cy={60} rx={23} ry={21} fill="#C8C9D0" />
    <Circle cx={42} cy={56} r={3} fill={INK} />
    <Circle cx={58} cy={56} r={3} fill={INK} />
    <Circle cx={50} cy={66} r={3.4} fill="#E88B9A" />
    <Line x1={30} y1={66} x2={42} y2={67} stroke={INK} strokeWidth={1.2} strokeLinecap="round" />
    <Line x1={58} y1={67} x2={70} y2={66} stroke={INK} strokeWidth={1.2} strokeLinecap="round" />
  </G>
);

const Chicken = () => (
  <G>
    <Circle cx={43} cy={28} r={6} fill="#E8553B" />
    <Circle cx={51} cy={25} r={6.5} fill="#E8553B" />
    <Circle cx={59} cy={29} r={5.5} fill="#E8553B" />
    <Ellipse cx={51} cy={57} rx={23} ry={26} fill="#FFFFFF" stroke="#EADFCB" strokeWidth={2} />
    <Circle cx={44} cy={50} r={3} fill={INK} />
    <Circle cx={58} cy={50} r={3} fill={INK} />
    <Polygon points="46,57 56,57 51,65" fill="#F2A541" />
    <Ellipse cx={51} cy={69} rx={3.5} ry={5} fill="#E8553B" />
  </G>
);

const Squirrel = () => (
  <G>
    <Path d="M70 84 C92 76 92 44 76 30 C70 44 78 58 66 70 Z" fill="#C9763E" />
    <Polygon points="32,42 36,22 46,36" fill="#D98A4E" />
    <Polygon points="62,42 58,22 48,36" fill="#D98A4E" />
    <Circle cx={47} cy={56} r={22} fill="#D98A4E" />
    <Ellipse cx={47} cy={64} rx={11} ry={8} fill="#F6DCC3" />
    <Circle cx={40} cy={52} r={3} fill={INK} />
    <Circle cx={54} cy={52} r={3} fill={INK} />
    <Ellipse cx={47} cy={60} rx={2.6} ry={2} fill={INK} />
  </G>
);

const Elephant = () => (
  <G>
    <Ellipse cx={24} cy={52} rx={15} ry={20} fill="#A9AFB8" />
    <Ellipse cx={76} cy={52} rx={15} ry={20} fill="#A9AFB8" />
    <Circle cx={50} cy={50} r={22} fill="#BCC2CA" />
    <Rect x={44} y={56} width={12} height={28} rx={6} fill="#BCC2CA" />
    <Circle cx={42} cy={46} r={3} fill={INK} />
    <Circle cx={58} cy={46} r={3} fill={INK} />
  </G>
);

const Giraffe = () => (
  <G>
    <Line x1={42} y1={30} x2={40} y2={18} stroke="#B8862F" strokeWidth={3.5} strokeLinecap="round" />
    <Line x1={58} y1={30} x2={60} y2={18} stroke="#B8862F" strokeWidth={3.5} strokeLinecap="round" />
    <Circle cx={40} cy={17} r={4} fill="#8A5A1E" />
    <Circle cx={60} cy={17} r={4} fill="#8A5A1E" />
    <Ellipse cx={28} cy={38} rx={8} ry={4.5} fill="#E9B949" />
    <Ellipse cx={72} cy={38} rx={8} ry={4.5} fill="#E9B949" />
    <Ellipse cx={50} cy={52} rx={20} ry={24} fill="#F0C75E" />
    <Circle cx={41} cy={42} r={4} fill="#C98B2B" />
    <Circle cx={61} cy={47} r={3.5} fill="#C98B2B" />
    <Circle cx={52} cy={36} r={2.5} fill="#C98B2B" />
    <Ellipse cx={50} cy={67} rx={13} ry={9} fill="#F6DCA0" />
    <Circle cx={43} cy={51} r={3} fill={INK} />
    <Circle cx={57} cy={51} r={3} fill={INK} />
    <Circle cx={46} cy={67} r={1.6} fill={INK} />
    <Circle cx={54} cy={67} r={1.6} fill={INK} />
  </G>
);

const Sprinter = () => (
  <G stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none">
    <Circle cx={58} cy={22} r={7} fill={INK} stroke="none" />
    <Path d="M54 34 L46 56" />
    <Path d="M52 38 L66 46 L74 40" />
    <Path d="M52 38 L38 42 L30 50" />
    <Path d="M46 56 L60 66 L56 82" />
    <Path d="M46 56 L36 70 L24 72" />
  </G>
);

const DRAWINGS: Record<MilestoneId, () => React.JSX.Element> = {
  penguin: Penguin,
  mouse: Mouse,
  chicken: Chicken,
  squirrel: Squirrel,
  elephant: Elephant,
  giraffe: Giraffe,
  bolt: Sprinter,
};

type MilestoneIconProps = { id: MilestoneId; size: number; locked?: boolean };

export const MilestoneIcon = ({ id, size, locked = false }: MilestoneIconProps) => {
  const Drawing = DRAWINGS[id];
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 100 100" opacity={locked ? LOCKED_OPACITY : 1}>
        <Circle cx={50} cy={50} r={50} fill={MILESTONE_TINTS[id]} />
        <Drawing />
      </Svg>
      {locked && size >= 44 ? (
        <View style={{ position: 'absolute', right: -2, bottom: -2, width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
          <LockIcon />
        </View>
      ) : null}
    </View>
  );
};
