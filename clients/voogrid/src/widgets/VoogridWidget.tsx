import { AccessoryWidgetBackground, HStack, Rectangle, RoundedRectangle, Spacer, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import { clipped, containerBackground, font, foregroundStyle, frame, offset, padding, rotationEffect, shadow } from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';
import type { WidgetEnvironment } from 'expo-widgets';
import type { VoogridWidgetProps } from './widget-props';
import { EMPTY_WIDGET_PROPS } from './widget-props';

const VoogridWidget = (props: VoogridWidgetProps, environment: WidgetEnvironment) => {
  'widget';
  const colors = {
    estoniaBlue: '#0072CE',
    black: '#000000',
    white: '#FFFFFF',
    finlandBlue: '#002F6C',
    badge: '#0B0D12',
    badgeAccent: '#5AA9FF',
    night: '#0E1116',
    ink: '#141414',
    muted: '#6B6964',
    track: '#EDEBE6',
    other: '#B9B6AE',
    shadow: '#00000066',
    clear: '#00000000',
  };
  const family = environment.widgetFamily ?? 'systemSmall';
  const whiteBackground = containerBackground(colors.white, 'widget');
  const nightBackground = containerBackground(colors.night, 'widget');
  const accessoryBackground = containerBackground(colors.clear, 'widget');

  if (family === 'accessoryInline') {
    return <Text modifiers={[accessoryBackground]}>{props.isEmpty ? props.emptyText : `EE ${props.homeCents} · FI ${props.neighbourCents}`}</Text>;
  }

  if (family === 'accessoryCircular') {
    return (
      <ZStack modifiers={[accessoryBackground]}>
        <AccessoryWidgetBackground />
        <VStack spacing={0}>
          <Text modifiers={[font({ size: 9, weight: 'bold' })]}>EE·FI</Text>
          <Text modifiers={[font({ size: 17, weight: 'heavy', design: 'rounded' })]}>{props.isEmpty ? '-' : props.ratioLabel}</Text>
          <Text modifiers={[font({ size: 9, weight: 'medium' })]}>{props.ratioCaption}</Text>
        </VStack>
      </ZStack>
    );
  }

  if (family === 'accessoryRectangular') {
    return (
      <HStack modifiers={[accessoryBackground, padding({ horizontal: 4 })]}>
        <VStack alignment="leading" spacing={0}>
          <Text modifiers={[font({ size: 11, weight: 'bold' })]}>EE</Text>
          <Text modifiers={[font({ size: 24, weight: 'heavy', design: 'rounded' })]}>{props.isEmpty ? '-' : props.homeCents}</Text>
        </VStack>
        <Spacer />
        <Text modifiers={[font({ size: 12, weight: 'heavy' })]}>VS</Text>
        <Spacer />
        <VStack alignment="trailing" spacing={0}>
          <Text modifiers={[font({ size: 11, weight: 'bold' })]}>FI</Text>
          <Text modifiers={[font({ size: 24, weight: 'heavy', design: 'rounded' })]}>{props.isEmpty ? '-' : props.neighbourCents}</Text>
        </VStack>
      </HStack>
    );
  }

  if (props.isEmpty) {
    return (
      <VStack modifiers={[nightBackground]}>
        <Text modifiers={[font({ size: 22, weight: 'heavy', design: 'rounded' }), foregroundStyle(colors.white)]}>{props.emptyText}</Text>
      </VStack>
    );
  }

  const flagDuel = (width: number, height: number, crossX: number, crossY: number, barSize: number) => {
    const angle = Math.atan(height / width);
    const angleDegrees = (angle * 180) / Math.PI;
    const diagonal = Math.sqrt(width * width + height * height);
    const windowWidth = diagonal * 2;
    const windowHeight = diagonal;
    const centerX = -Math.sin(angle) * (windowHeight / 2);
    const centerY = -Math.cos(angle) * (windowHeight / 2);
    const childX = -(Math.cos(angle) * centerX - Math.sin(angle) * centerY);
    const childY = -(Math.sin(angle) * centerX + Math.cos(angle) * centerY);
    const stripeHeight = height / 3;
    return (
      <ZStack modifiers={[frame({ width, height }), clipped()]}>
        <Rectangle modifiers={[frame({ width, height }), foregroundStyle(colors.white)]} />
        <Rectangle modifiers={[frame({ width: barSize, height }), foregroundStyle(colors.finlandBlue), offset({ x: crossX - width / 2 })]} />
        <Rectangle modifiers={[frame({ width, height: barSize }), foregroundStyle(colors.finlandBlue), offset({ y: crossY - height / 2 })]} />
        <ZStack
          modifiers={[
            frame({ width: windowWidth, height: windowHeight }),
            clipped(),
            rotationEffect(-angleDegrees),
            offset({ x: centerX, y: centerY }),
            shadow({ radius: 6, color: colors.shadow }),
          ]}
        >
          <VStack spacing={0} modifiers={[frame({ width: width * 2, height }), rotationEffect(angleDegrees), offset({ x: childX, y: childY })]}>
            <Rectangle modifiers={[frame({ width: width * 2, height: stripeHeight }), foregroundStyle(colors.estoniaBlue)]} />
            <Rectangle modifiers={[frame({ width: width * 2, height: stripeHeight }), foregroundStyle(colors.black)]} />
            <Rectangle modifiers={[frame({ width: width * 2, height: stripeHeight }), foregroundStyle(colors.white)]} />
          </VStack>
        </ZStack>
      </ZStack>
    );
  };

  const duelTile = (side: number) => (
    <ZStack modifiers={[frame({ width: side, height: side })]}>
      {flagDuel(side, side, side * 0.5, side * 0.38, side * 0.13)}
      <VStack modifiers={[padding({ all: 12 })]}>
        <HStack>
          <VStack alignment="leading" spacing={0}>
            <Text modifiers={[font({ size: 11, weight: 'bold' }), foregroundStyle(colors.white)]}>EE</Text>
            <Text modifiers={[font({ size: 28, weight: 'heavy', design: 'rounded' }), foregroundStyle(colors.white)]}>{props.homeCents}</Text>
          </VStack>
          <Spacer />
        </HStack>
        <Spacer />
        <HStack>
          <Spacer />
          <VStack alignment="trailing" spacing={0}>
            <Text modifiers={[font({ size: 28, weight: 'heavy', design: 'rounded' }), foregroundStyle(colors.finlandBlue)]}>{props.neighbourCents}</Text>
            <Text modifiers={[font({ size: 11, weight: 'bold' }), foregroundStyle(colors.finlandBlue)]}>FI</Text>
          </VStack>
        </HStack>
      </VStack>
      <ZStack modifiers={[shadow({ radius: 4, color: colors.shadow })]}>
        <RoundedRectangle cornerRadius={24} modifiers={[frame({ width: 48, height: 48 }), foregroundStyle(colors.badge)]} />
        <VStack spacing={0}>
          <Text modifiers={[font({ size: 11, weight: 'black', design: 'rounded' }), foregroundStyle(colors.white)]}>VS</Text>
          <Text modifiers={[font({ size: 13, weight: 'heavy', design: 'rounded' }), foregroundStyle(colors.badgeAccent)]}>{props.ratioLabel}</Text>
        </VStack>
      </ZStack>
    </ZStack>
  );

  if (family === 'systemMedium') {
    return (
      <HStack spacing={0} modifiers={[whiteBackground]}>
        {duelTile(170)}
        <VStack alignment="leading" spacing={8} modifiers={[padding({ horizontal: 14, vertical: 12 })]}>
          <Text modifiers={[font({ size: 11, weight: 'bold' }), foregroundStyle(colors.muted)]}>{props.listTitle}</Text>
          {props.zones.map((zone) => (
            <HStack key={zone.code} spacing={8}>
              <Text modifiers={[font({ size: 12, weight: 'bold' }), foregroundStyle(colors.ink), frame({ width: 24, alignment: 'leading' })]}>{zone.code}</Text>
              <ZStack alignment="leading">
                <RoundedRectangle cornerRadius={4} modifiers={[frame({ width: 80, height: 8 }), foregroundStyle(colors.track)]} />
                <RoundedRectangle
                  cornerRadius={4}
                  modifiers={[
                    frame({ width: Math.max(6, zone.share * 80), height: 8 }),
                    foregroundStyle(zone.role === 'home' ? colors.estoniaBlue : zone.role === 'neighbour' ? colors.finlandBlue : colors.other),
                  ]}
                />
              </ZStack>
              <Spacer />
              <Text modifiers={[font({ size: 13, weight: 'heavy', design: 'rounded' }), foregroundStyle(colors.ink)]}>{zone.cents}</Text>
            </HStack>
          ))}
          <Spacer />
        </VStack>
      </HStack>
    );
  }

  return <ZStack modifiers={[whiteBackground]}>{duelTile(170)}</ZStack>;
};

export default createWidget('VoogridWidget', VoogridWidget, EMPTY_WIDGET_PROPS);
