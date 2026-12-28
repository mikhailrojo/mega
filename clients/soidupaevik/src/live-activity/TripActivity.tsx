import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { font, foregroundStyle, padding } from '@expo/ui/swift-ui/modifiers';
import { createLiveActivity, type LiveActivityEnvironment } from 'expo-widgets';

export type TripActivityProps = {
  title: string;
  subtitle: string;
  kmLabel: string;
  kmText: string;
  euroText: string;
  minutesText: string;
};

const TripActivity = (props: TripActivityProps, environment: LiveActivityEnvironment) => {
  'widget';
  const accent = environment.isLuminanceReduced ? '#FFFFFF' : '#4C7DFF';
  const muted = '#A9B3CC';
  return {
    banner: (
      <VStack alignment="leading" spacing={2} modifiers={[padding({ horizontal: 14, vertical: 10 })]}>
        <HStack>
          <Text modifiers={[font({ size: 13, weight: 'semibold' })]}>{props.title}</Text>
          <Spacer />
          <Text modifiers={[font({ size: 13 }), foregroundStyle(muted)]}>{props.minutesText}</Text>
        </HStack>
        <HStack>
          <Text modifiers={[font({ size: 28, weight: 'semibold' })]}>{`${props.kmText} ${props.kmLabel}`}</Text>
          <Spacer />
          <Text modifiers={[font({ size: 18, weight: 'bold' }), foregroundStyle(accent)]}>{props.euroText}</Text>
        </HStack>
        <Text modifiers={[font({ size: 11 }), foregroundStyle(muted)]}>{props.subtitle}</Text>
      </VStack>
    ),
    compactLeading: <Text modifiers={[foregroundStyle(accent)]}>{`${props.kmText} ${props.kmLabel}`}</Text>,
    compactTrailing: <Text modifiers={[foregroundStyle(accent)]}>{props.euroText}</Text>,
    minimal: <Text modifiers={[foregroundStyle(accent)]}>{props.kmText}</Text>,
    expandedLeading: (
      <VStack alignment="leading" modifiers={[padding({ all: 8 })]}>
        <Text modifiers={[font({ size: 12 })]}>{props.title}</Text>
        <Text modifiers={[font({ size: 22, weight: 'semibold' })]}>{`${props.kmText} ${props.kmLabel}`}</Text>
      </VStack>
    ),
    expandedTrailing: (
      <VStack alignment="trailing" modifiers={[padding({ all: 8 })]}>
        <Text modifiers={[font({ size: 12 }), foregroundStyle(muted)]}>{props.minutesText}</Text>
        <Text modifiers={[font({ size: 17, weight: 'bold' }), foregroundStyle(accent)]}>{props.euroText}</Text>
      </VStack>
    ),
    expandedBottom: <Text modifiers={[font({ size: 12 }), foregroundStyle(muted)]}>{props.subtitle}</Text>,
  };
};

export default createLiveActivity('TripActivity', TripActivity);
