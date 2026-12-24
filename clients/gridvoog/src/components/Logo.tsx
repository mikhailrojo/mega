import Svg, { Circle, Path } from 'react-native-svg';
import { COLORS } from '../constants/theme';

type LogoProps = {
  size: number;
  background: string;
};

export const LogoRings = ({ size, background }: LogoProps) => (
  <Svg width={size} height={size} viewBox="160 272 704 480" accessibilityElementsHidden>
    <Circle cx={400} cy={512} r={180} fill="none" stroke={COLORS.neighbour} strokeWidth={72} />
    <Circle cx={624} cy={512} r={180} fill="none" stroke={COLORS.home} strokeWidth={72} />
    <Path d="M478.9,350.2 A180,180 0 0 1 541.8,401.2" fill="none" stroke={background} strokeWidth={104} />
    <Path d="M431.3,334.7 A180,180 0 0 1 566.9,444.6" fill="none" stroke={COLORS.neighbour} strokeWidth={72} />
  </Svg>
);
