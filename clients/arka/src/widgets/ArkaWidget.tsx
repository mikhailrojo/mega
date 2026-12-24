import { Circle, HStack, Spacer, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, frame, lineLimit, opacity } from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';
import type { WidgetEnvironment } from 'expo-widgets';
import type { ArkaWidgetProps } from './widget-props';

const ArkaWidget = (props: ArkaWidgetProps, environment: WidgetEnvironment) => {
  'widget';
  const colors = {
    ink: '#FFF8EC',
    muted: '#B3FFF8EC',
    warm: '#FFD27A',
    night: '#0E1238',
  };
  const skyColors = props.skyColors.length > 0 ? props.skyColors : [colors.night, colors.night];
  const background = containerBackground(
    { type: 'linearGradient', colors: skyColors, startPoint: { x: 0, y: 0 }, endPoint: { x: 0, y: 1 } },
    'widget',
  );
  const family = environment.widgetFamily ?? 'systemSmall';
  const sunOpacity = Math.max(0.25, Math.min(1, props.sunElevation + 0.6));
  const detail = props.hasAlarm ? `${props.soundTitle} · ${props.daysLabel}` : props.emptyHint;

  const sun = (size: number) => (
    <ZStack>
      <Circle modifiers={[frame({ width: size * 1.8, height: size * 1.8 }), foregroundStyle(colors.warm), opacity(sunOpacity * 0.25)]} />
      <Circle modifiers={[frame({ width: size, height: size }), foregroundStyle(colors.warm), opacity(sunOpacity)]} />
    </ZStack>
  );

  if (family === 'accessoryInline') {
    return <Text>{props.hasAlarm ? `Ärka ${props.timeLabel}` : props.emptyTitle}</Text>;
  }

  if (family === 'accessoryCircular') {
    return (
      <VStack spacing={0}>
        <Text modifiers={[font({ size: 11, weight: 'semibold' })]}>Ärka</Text>
        <Text modifiers={[font({ size: 15, weight: 'bold', design: 'rounded' })]}>{props.hasAlarm ? props.timeLabel : '--:--'}</Text>
      </VStack>
    );
  }

  if (family === 'accessoryRectangular') {
    return (
      <VStack alignment="leading" spacing={1}>
        <Text modifiers={[font({ size: 12, weight: 'semibold' })]}>Ärka</Text>
        <Text modifiers={[font({ size: 22, weight: 'bold', design: 'rounded' })]}>{props.hasAlarm ? props.timeLabel : props.emptyTitle}</Text>
        <Text modifiers={[font({ size: 12 }), lineLimit(1)]}>{detail}</Text>
      </VStack>
    );
  }

  if (family === 'systemMedium') {
    return (
      <HStack spacing={12} modifiers={[background]}>
        <VStack alignment="leading" spacing={4}>
          <Text modifiers={[font({ size: 13, weight: 'bold', design: 'rounded' }), foregroundStyle(colors.warm)]}>Ärka</Text>
          <Spacer />
          <Text modifiers={[font({ size: props.hasAlarm ? 52 : 26, weight: 'heavy', design: 'rounded' }), foregroundStyle(colors.ink)]}>
            {props.hasAlarm ? props.timeLabel : props.emptyTitle}
          </Text>
          <Text modifiers={[font({ size: 13, weight: 'medium' }), foregroundStyle(colors.muted), lineLimit(1)]}>{detail}</Text>
        </VStack>
        <Spacer />
        {sun(58)}
      </HStack>
    );
  }

  return (
    <VStack alignment="leading" spacing={2} modifiers={[background]}>
      <HStack>
        <Text modifiers={[font({ size: 13, weight: 'bold', design: 'rounded' }), foregroundStyle(colors.warm)]}>Ärka</Text>
        <Spacer />
        {sun(18)}
      </HStack>
      <Spacer />
      <Text modifiers={[font({ size: props.hasAlarm ? 40 : 20, weight: 'heavy', design: 'rounded' }), foregroundStyle(colors.ink)]}>
        {props.hasAlarm ? props.timeLabel : props.emptyTitle}
      </Text>
      <Text modifiers={[font({ size: 12, weight: 'medium' }), foregroundStyle(colors.muted), lineLimit(2)]}>{detail}</Text>
    </VStack>
  );
};

export default createWidget('ArkaWidget', ArkaWidget);
