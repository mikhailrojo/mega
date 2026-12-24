import { useWindowDimensions } from 'react-native';
import { SPACING } from '../constants/theme';

export const useContentWidth = (): number => {
  const { width } = useWindowDimensions();
  return width - 2 * (SPACING.screen + SPACING.cardHorizontal);
};
