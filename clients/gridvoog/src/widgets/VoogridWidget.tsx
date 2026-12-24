import { Gauge, HStack, RoundedRectangle, Spacer, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, frame, gaugeStyle, opacity, padding } from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';
import type { WidgetEnvironment } from 'expo-widgets';
import type { VoogridWidgetProps } from './widget-props';
import { EMPTY_WIDGET_PROPS } from './widget-props';

const VoogridWidget = (props: VoogridWidgetProps, environment: WidgetEnvironment) => {
  'widget';
  const isDark = environment.colorScheme === 'dark';
  const colors = {
    background: isDark ? '#1C1C1E' : '#FFFFFF',
    ink: isDark ? '#F5F5F2' : '#141414',
    muted: isDark ? '#A3A19B' : '#6B6964',
    home: isDark ? '#F26B2A' : '#E8590C',
    neighbour: isDark ? '#4F82F7' : '#2563EB',
    other: isDark ? '#4A4946' : '#CFCCC4',
    track: isDark ? '#2C2C2E' : '#EDEBE6',
  };
  const family = environment.widgetFamily ?? 'systemSmall';
  const background = containerBackground(colors.background, 'widget');

  if (family === 'accessoryInline') {
    return <Text>{props.isEmpty ? props.emptyText : `EE ${props.percentLabel} vs FI`}</Text>;
  }

  if (family === 'accessoryCircular') {
    return (
      <Gauge value={props.importPercent} min={0} max={100} modifiers={[gaugeStyle('circular')]} currentValueLabel={<Text>{String(props.importPercent)}</Text>}>
        <Text>imp</Text>
      </Gauge>
    );
  }

  if (family === 'accessoryRectangular') {
    return (
      <VStack alignment="leading" spacing={2}>
        <Text modifiers={[font({ size: 15, weight: 'bold' })]}>{props.isEmpty ? props.emptyText : `EE ${props.percentLabel} vs FI`}</Text>
        <Text modifiers={[font({ size: 13 })]}>{props.isEmpty ? '' : `${props.homeCents} · ${props.neighbourCents} ¢`}</Text>
        {props.hourLabel !== '' && (
          <Text modifiers={[font({ size: 13 })]}>{`${props.hourLabel}  ${props.hourHomeCents} · ${props.hourNeighbourCents}`}</Text>
        )}
      </VStack>
    );
  }

  if (props.isEmpty) {
    return (
      <VStack modifiers={[background]}>
        <Text modifiers={[font({ size: 20, weight: 'bold' }), foregroundStyle(colors.home)]}>{props.emptyText}</Text>
      </VStack>
    );
  }

  const comparisonBlock = (barWidth: number, numberSize: number) => (
    <VStack alignment="leading" spacing={8}>
      <Text modifiers={[font({ size: 12 }), foregroundStyle(colors.muted)]}>{props.compareLabel}</Text>
      <Text modifiers={[font({ size: numberSize, weight: 'bold' }), foregroundStyle(colors.home)]}>{props.percentLabel}</Text>
      <Text modifiers={[font({ size: 11 }), foregroundStyle(colors.muted)]}>{props.caption}</Text>
      <VStack alignment="leading" spacing={4}>
        <RoundedRectangle cornerRadius={3} modifiers={[frame({ width: Math.max(6, barWidth * props.homeShare), height: 8 }), foregroundStyle(colors.home)]} />
        <RoundedRectangle cornerRadius={3} modifiers={[frame({ width: Math.max(6, barWidth * props.neighbourShare), height: 8 }), foregroundStyle(colors.neighbour)]} />
      </VStack>
    </VStack>
  );

  const hourlyColumns = (columnWidth: number, maxHeight: number) => (
    <HStack alignment="bottom" spacing={2}>
      {props.hourly.map((share, hourIndex) => (
        <RoundedRectangle
          key={String(hourIndex)}
          cornerRadius={1.5}
          modifiers={[
            frame({ width: columnWidth, height: Math.max(3, share * maxHeight) }),
            foregroundStyle(colors.home),
            opacity(hourIndex === props.currentHourIndex ? 1 : 0.3),
          ]}
        />
      ))}
    </HStack>
  );

  if (family === 'systemMedium') {
    return (
      <HStack spacing={14} modifiers={[background]}>
        {comparisonBlock(110, 32)}
        <Spacer />
        <VStack alignment="trailing" spacing={6}>
          <Text modifiers={[font({ size: 11 }), foregroundStyle(colors.muted)]}>
            {props.hourLabel === '' ? `${props.homeCents} · ${props.neighbourCents} ¢` : `${props.hourLabel}  EE ${props.hourHomeCents} · FI ${props.hourNeighbourCents}`}
          </Text>
          {hourlyColumns(4, 86)}
        </VStack>
      </HStack>
    );
  }

  if (family === 'systemLarge') {
    return (
      <VStack alignment="leading" spacing={14} modifiers={[background]}>
        {comparisonBlock(280, 44)}
        <HStack alignment="bottom" spacing={10}>
          {props.zones.map((zone) => (
            <VStack key={zone.code} spacing={4}>
              <Text modifiers={[font({ size: 10 }), foregroundStyle(colors.ink)]}>{zone.cents}</Text>
              <RoundedRectangle
                cornerRadius={3}
                modifiers={[
                  frame({ width: 22, height: Math.max(3, zone.share * 92) }),
                  foregroundStyle(zone.role === 'home' ? colors.home : zone.role === 'neighbour' ? colors.neighbour : colors.other),
                ]}
              />
              <Text modifiers={[font({ size: 10 }), foregroundStyle(colors.muted)]}>{zone.code}</Text>
            </VStack>
          ))}
        </HStack>
        <HStack spacing={6}>
          <Text modifiers={[font({ size: 12 }), foregroundStyle(colors.muted)]}>{props.importLabel}</Text>
          <Text modifiers={[font({ size: 12, weight: 'bold' }), foregroundStyle(colors.neighbour)]}>{`${props.importPercent}%`}</Text>
          <Spacer />
          <Text modifiers={[font({ size: 12 }), foregroundStyle(colors.muted)]}>{props.hourLabel}</Text>
        </HStack>
      </VStack>
    );
  }

  return (
    <VStack alignment="leading" modifiers={[background, padding({ all: 2 })]}>
      <ZStack>{comparisonBlock(120, 34)}</ZStack>
    </VStack>
  );
};

export default createWidget('VoogridWidget', VoogridWidget, EMPTY_WIDGET_PROPS);
