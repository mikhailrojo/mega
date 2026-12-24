import { Circle, HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, frame, lineLimit, minimumScaleFactor } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

export type AuroraWidgetNight = {
  day: string;
  percent: string;
  dotSize: number;
  dotColor: string;
};

export type AuroraWidgetProps = {
  title: string;
  subtitle: string;
  place: string;
  bestPercent: string;
  nights: AuroraWidgetNight[];
};

const AuroraWidget = (props: AuroraWidgetProps, environment: WidgetEnvironment) => {
  'widget';
  const skyBackground = containerBackground(
    { type: 'linearGradient', colors: ['#0C1426', '#26385E', '#6E6A8A'], startPoint: { x: 0.5, y: 0 }, endPoint: { x: 0.5, y: 1 } },
    'widget',
  );
  if (environment.widgetFamily === 'systemSmall') {
    return (
      <VStack alignment="leading" spacing={4} modifiers={[skyBackground]}>
        <Text modifiers={[font({ size: 13, weight: 'medium' }), foregroundStyle('#B7C4CD')]}>{props.place}</Text>
        <Spacer />
        <Text modifiers={[font({ size: 44, design: 'serif' }), foregroundStyle('#7CF5B4')]}>{props.bestPercent}</Text>
        <Text modifiers={[font({ size: 15, weight: 'semibold' }), foregroundStyle('#EEF3F6'), lineLimit(2), minimumScaleFactor(0.8)]}>{props.title}</Text>
      </VStack>
    );
  }
  return (
    <VStack alignment="leading" spacing={10} modifiers={[skyBackground]}>
      <HStack>
        <Text modifiers={[font({ size: 24, design: 'serif' }), foregroundStyle('#EEF3F6'), lineLimit(1), minimumScaleFactor(0.7)]}>{props.title}</Text>
        <Spacer />
        <Text modifiers={[font({ size: 13 }), foregroundStyle('#B7C4CD')]}>{props.place}</Text>
      </HStack>
      <Text modifiers={[font({ size: 13 }), foregroundStyle('#B7C4CD'), lineLimit(1)]}>{props.subtitle}</Text>
      <Spacer />
      <HStack spacing={0}>
        {props.nights.map((night) => (
          <VStack key={night.day} spacing={4} modifiers={[frame({ maxWidth: 1000 })]}>
            <VStack modifiers={[frame({ height: 22 })]}>
              <Circle modifiers={[foregroundStyle(night.dotColor), frame({ width: night.dotSize, height: night.dotSize })]} />
            </VStack>
            <Text modifiers={[font({ size: 11, weight: 'medium' }), foregroundStyle('#EEF3F6')]}>{night.percent}</Text>
            <Text modifiers={[font({ size: 10 }), foregroundStyle('#8A97A3')]}>{night.day}</Text>
          </VStack>
        ))}
      </HStack>
    </VStack>
  );
};

export default createWidget<AuroraWidgetProps>('AuroraWidget', AuroraWidget, {
  title: 'Aurora Tonight',
  subtitle: '',
  place: '',
  bestPercent: '–',
  nights: [],
});
