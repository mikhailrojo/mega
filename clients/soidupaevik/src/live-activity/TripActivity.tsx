import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { font, foregroundStyle, padding } from '@expo/ui/swift-ui/modifiers';
import { createLiveActivity, type LiveActivityEnvironment } from 'expo-widgets';

export type TripActivityProps = {
  title: string;
  kmLabel: string;
  kmText: string;
  euroText: string;
  minutesText: string;
};

const TripActivity = (props: TripActivityProps, environment: LiveActivityEnvironment) => {
  'widget';
  const accent = environment.isLuminanceReduced ? '#FFFFFF' : '#8FE0B5';
  return {
    banner: (
      <VStack alignment="leading" spacing={6} modifiers={[padding({ all: 16 })]}>
        <HStack>
          <Text modifiers={[font({ size: 14, weight: 'semibold' })]}>{props.title}</Text>
          <Spacer />
          <Text modifiers={[font({ size: 14 })]}>{props.minutesText}</Text>
        </HStack>
        <HStack>
          <Text modifiers={[font({ size: 40, weight: 'semibold', })]}>{`${props.kmText} ${props.kmLabel}`}</Text>
          <Spacer />
          <Text modifiers={[font({ size: 18, weight: 'semibold' }), foregroundStyle(accent)]}>{`+${props.euroText} €`}</Text>
        </HStack>
      </VStack>
    ),
    compactLeading: <Text modifiers={[foregroundStyle(accent)]}>{`${props.kmText} ${props.kmLabel}`}</Text>,
    compactTrailing: <Text>{`${props.euroText} €`}</Text>,
    minimal: <Text modifiers={[foregroundStyle(accent)]}>{props.kmText}</Text>,
    expandedLeading: (
      <VStack alignment="leading" modifiers={[padding({ all: 8 })]}>
        <Text modifiers={[font({ size: 12 })]}>{props.title}</Text>
        <Text modifiers={[font({ size: 28, })]}>{`${props.kmText} ${props.kmLabel}`}</Text>
      </VStack>
    ),
    expandedTrailing: (
      <VStack alignment="trailing" modifiers={[padding({ all: 8 })]}>
        <Text modifiers={[font({ size: 12 })]}>{props.minutesText}</Text>
        <Text modifiers={[font({ size: 20, weight: 'semibold' }), foregroundStyle(accent)]}>{`+${props.euroText} €`}</Text>
      </VStack>
    ),
    expandedBottom: <Text modifiers={[font({ size: 12 })]}>Sõidupäevik</Text>,
  };
};

export default createLiveActivity('TripActivity', TripActivity);
