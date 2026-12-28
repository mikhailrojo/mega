import Svg, { Circle, Path } from 'react-native-svg';

import { COLORS } from '../theme';

const ICON_SIZE = 18;
const STROKE_WIDTH = 2;

export const ReportIcon = () => (
  <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke={COLORS.ink} strokeWidth={STROKE_WIDTH}>
    <Path d="M7 3h7l4 4v14H7z" />
    <Path d="M10 12h5M10 16h5" />
  </Svg>
);

export const SlidersIcon = () => (
  <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke={COLORS.ink} strokeWidth={STROKE_WIDTH} strokeLinecap="round">
    <Path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
    <Circle cx={16} cy={7} r={2} />
    <Circle cx={10} cy={17} r={2} />
  </Svg>
);
