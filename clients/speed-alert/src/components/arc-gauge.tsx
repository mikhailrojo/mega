import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useSettings } from '../settings/settings-provider';
import { FONTS } from '../theme/palettes';
import { ARC_HEIGHT, ARC_WIDTH, getArcPath, getLimitShare, TRACK_PATH } from './arc-geometry';

const ARC_STROKE_WIDTH = 18;
const GLOW_STROKE_WIDTH = 34;
const GLOW_OPACITY = 0.22;
const NUMBER_TOP = 84;
const GAUGE_HEIGHT = 234;

type ArcGaugeProps = {
  valueKmh: number;
  caption: string;
  isHighlighted: boolean;
};

export const ArcGauge = ({ valueKmh, caption, isHighlighted }: ArcGaugeProps) => {
  const { palette } = useSettings();
  const valuePath = getArcPath(getLimitShare(valueKmh));
  return (
    <View style={{ width: ARC_WIDTH, height: GAUGE_HEIGHT }}>
      <Svg width={ARC_WIDTH} height={ARC_HEIGHT} viewBox={`0 0 ${ARC_WIDTH} ${ARC_HEIGHT}`}>
        <Path d={TRACK_PATH} stroke={palette.track} strokeWidth={ARC_STROKE_WIDTH} strokeLinecap="round" fill="none" />
        <Path d={valuePath} stroke={palette.accent} strokeOpacity={GLOW_OPACITY} strokeWidth={GLOW_STROKE_WIDTH} strokeLinecap="round" fill="none" />
        <Path d={valuePath} stroke={palette.accent} strokeWidth={ARC_STROKE_WIDTH} strokeLinecap="round" fill="none" />
      </Svg>
      <View style={{ position: 'absolute', left: 0, right: 0, top: NUMBER_TOP, alignItems: 'center' }}>
        <Text style={{ fontFamily: FONTS.black, fontSize: 92, letterSpacing: -3, color: isHighlighted ? palette.accent : palette.text, fontVariant: ['tabular-nums'] }}>
          {valueKmh}
        </Text>
        <Text style={{ marginTop: -18, fontFamily: FONTS.extraBold, fontSize: 13, letterSpacing: 2, color: palette.muted }}>{caption}</Text>
      </View>
    </View>
  );
};
