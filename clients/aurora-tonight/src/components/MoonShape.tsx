import { Circle, ClipPath, Defs, G, Path } from 'react-native-svg';
import { COLORS } from '../constants/theme';
import { MOON_GLOW_OPACITY, MOON_GLOW_SCALE, MOON_MARIA, MOON_MARIA_COLOR, MOON_MARIA_OPACITY } from '../constants/moon';
import { getMoonPath } from '../forecast/arch-geometry';

type MoonShapeProps = {
  clipId: string;
  centerX: number;
  centerY: number;
  radius: number;
  phase: number;
};

export const MoonShape = ({ clipId, centerX, centerY, radius, phase }: MoonShapeProps) => {
  const litPath = getMoonPath(phase, centerX, centerY, radius);
  return (
    <G>
      <Defs>
        <ClipPath id={clipId}>
          <Path d={litPath} />
        </ClipPath>
      </Defs>
      <Circle cx={centerX} cy={centerY} r={radius * MOON_GLOW_SCALE} fill={COLORS.moon} fillOpacity={MOON_GLOW_OPACITY} />
      <Circle cx={centerX} cy={centerY} r={radius} fill={COLORS.moon} fillOpacity={MOON_GLOW_OPACITY} />
      <Path d={litPath} fill={COLORS.moon} />
      <G clipPath={`url(#${clipId})`}>
        {MOON_MARIA.map((spot) => (
          <Circle
            key={`${spot.x}-${spot.y}`}
            cx={centerX + spot.x * radius}
            cy={centerY + spot.y * radius}
            r={spot.radius * radius}
            fill={MOON_MARIA_COLOR}
            fillOpacity={MOON_MARIA_OPACITY}
          />
        ))}
      </G>
    </G>
  );
};
