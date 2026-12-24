import { View } from 'react-native';

import { useSettings } from '../settings/settings-provider';

const STEP_COUNT = 3;
const DOT_SIZE = 6;
const ACTIVE_DOT_WIDTH = 22;

export const StepDots = ({ activeStep }: { activeStep: number }) => {
  const { palette } = useSettings();
  return (
    <View style={{ flexDirection: 'row', gap: 6, height: 44, alignItems: 'center' }} accessibilityElementsHidden>
      {Array.from({ length: STEP_COUNT }, (_, step) => (
        <View
          key={step}
          style={{
            width: step === activeStep ? ACTIVE_DOT_WIDTH : DOT_SIZE,
            height: DOT_SIZE,
            borderRadius: DOT_SIZE / 2,
            backgroundColor: step === activeStep ? palette.accent : palette.track,
          }}
        />
      ))}
    </View>
  );
};
