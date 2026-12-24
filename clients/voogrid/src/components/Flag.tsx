import Svg, { Rect } from 'react-native-svg';

const FLAG_WIDTH = 18;
const FLAG_HEIGHT = 12;

type FlagProps = {
  country: string;
};

const FlagStripes = ({ country }: FlagProps) => {
  if (country === 'EE') {
    return (
      <>
        <Rect width={18} height={4} fill="#0072CE" />
        <Rect y={4} width={18} height={4} fill="#000000" />
        <Rect y={8} width={18} height={4} fill="#FFFFFF" />
      </>
    );
  }
  if (country === 'FI') {
    return (
      <>
        <Rect width={18} height={12} fill="#FFFFFF" />
        <Rect x={5} width={3} height={12} fill="#002F6C" />
        <Rect y={4.5} width={18} height={3} fill="#002F6C" />
      </>
    );
  }
  if (country === 'LV') {
    return (
      <>
        <Rect width={18} height={12} fill="#9E3039" />
        <Rect y={4.8} width={18} height={2.4} fill="#FFFFFF" />
      </>
    );
  }
  if (country === 'LT') {
    return (
      <>
        <Rect width={18} height={4} fill="#FDB913" />
        <Rect y={4} width={18} height={4} fill="#006A44" />
        <Rect y={8} width={18} height={4} fill="#C1272D" />
      </>
    );
  }
  return <Rect width={18} height={12} fill="#CFCCC4" />;
};

export const Flag = ({ country }: FlagProps) => (
  <Svg width={FLAG_WIDTH} height={FLAG_HEIGHT} viewBox="0 0 18 12" accessibilityLabel={country}>
    <FlagStripes country={country} />
    <Rect width={18} height={12} fill="none" stroke="#DDDAD3" strokeWidth={0.8} />
  </Svg>
);
