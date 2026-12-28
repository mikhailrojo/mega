import Svg, { Circle, Path } from 'react-native-svg';

import { COLORS } from '../theme';

const ICON_SIZE = 18;
const STROKE_WIDTH = 2;
const ACTION_ICON_SIZE = 24;
const ACTION_STROKE_WIDTH = 1.7;
const CHEVRON_SIZE = 16;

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

export const ExportIcon = () => (
  <Svg width={ACTION_ICON_SIZE} height={ACTION_ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke={COLORS.ink} strokeWidth={ACTION_STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8" />
  </Svg>
);

export const PlusIcon = () => (
  <Svg width={ACTION_ICON_SIZE} height={ACTION_ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke={COLORS.ink} strokeWidth={ACTION_STROKE_WIDTH} strokeLinecap="round">
    <Path d="M12 5v14M5 12h14" />
  </Svg>
);

export const ChevronDownIcon = () => (
  <Svg width={CHEVRON_SIZE} height={CHEVRON_SIZE} viewBox="0 0 24 24" fill="none" stroke={COLORS.muted} strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M6 9l6 6 6-6" />
  </Svg>
);
