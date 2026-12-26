import { Circle, HStack, Rectangle, RoundedRectangle, Spacer, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import {
  blur,
  clipShape,
  containerBackground,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  minimumScaleFactor,
  offset,
  opacity,
  padding,
  rotationEffect,
  scaleEffect,
} from '@expo/ui/swift-ui/modifiers';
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
  moonPhase: number;
  moonShadowShift: number;
  auroraOpacity: number;
  rayHeights: number[];
  nights: AuroraWidgetNight[];
  sceneImage: string;
  smallSceneImage: string;
  moonImage: string;
};

const AuroraWidget = (props: AuroraWidgetProps, environment: WidgetEnvironment) => {
  'widget';
  const fill = 10000;
  const treeSizes = [18, 26, 15, 30, 20, 24, 14, 28, 19, 23, 16, 27, 21, 15, 25, 18, 29, 17, 22, 26];
  const stars = [
    { x: 22, y: 18 },
    { x: 64, y: 40 },
    { x: 108, y: 12 },
    { x: 140, y: 64 },
    { x: 182, y: 24 },
    { x: 214, y: 58 },
    { x: 252, y: 16 },
    { x: 296, y: 44 },
    { x: 40, y: 76 },
    { x: 318, y: 82 },
  ];
  const isSmall = environment.widgetFamily === 'systemSmall';
  const rays = isSmall ? props.rayHeights.slice(0, 15) : props.rayHeights;
  const trees = isSmall ? treeSizes.slice(0, 8) : treeSizes.slice(0, 18);
  const skyBackground = containerBackground(
    { type: 'linearGradient', colors: ['#070C1A', '#152645', '#2B3B5E'], startPoint: { x: 0.5, y: 0 }, endPoint: { x: 0.5, y: 1 } },
    'widget',
  );
  const scene = (
    <ZStack alignment="topLeading" modifiers={[frame({ maxWidth: fill, maxHeight: fill, alignment: 'topLeading' })]}>
      {stars.map((star) => (
        <Circle key={`${star.x}-${star.y}`} modifiers={[foregroundStyle('#EEF3F6'), opacity(0.8), frame({ width: 2, height: 2 }), offset({ x: star.x, y: star.y })]} />
      ))}
      <VStack
        modifiers={[
          frame({ maxWidth: fill, maxHeight: fill, alignment: isSmall ? 'bottom' : 'bottomTrailing' }),
          padding({ bottom: 18, trailing: isSmall ? 0 : 12 }),
        ]}
      >
        <HStack alignment="bottom" spacing={3} modifiers={[blur(4), rotationEffect(-6), opacity(props.auroraOpacity)]}>
          {rays.map((height, index) => (
            <Rectangle
              key={`${index}-${height}`}
              modifiers={[
                foregroundStyle({
                  type: 'linearGradient',
                  colors: ['#7CF5B400', '#7CF5B4F2', '#8FB8FF80', '#C9B8FF00'],
                  startPoint: { x: 0.5, y: 1 },
                  endPoint: { x: 0.5, y: 0 },
                }),
                frame({ width: 6, height }),
              ]}
            />
          ))}
        </HStack>
      </VStack>
      <VStack modifiers={[frame({ maxWidth: fill, maxHeight: fill, alignment: 'topTrailing' }), padding({ top: 9, trailing: 9 })]}>
        <ZStack>
          <Circle modifiers={[foregroundStyle('#F4F1E8'), opacity(0.12), frame({ width: 30, height: 30 })]} />
          <ZStack modifiers={[frame({ width: 16, height: 16 }), clipShape('circle')]}>
            <Circle modifiers={[foregroundStyle('#F4F1E8')]} />
            <Circle modifiers={[foregroundStyle('#B9B3A3'), opacity(0.55), frame({ width: 4.8, height: 4.8 }), offset({ x: -2.4, y: -2 })]} />
            <Circle modifiers={[foregroundStyle('#B9B3A3'), opacity(0.55), frame({ width: 3.5, height: 3.5 }), offset({ x: 2.6, y: 1 })]} />
            <Circle modifiers={[foregroundStyle('#B9B3A3'), opacity(0.55), frame({ width: 2.7, height: 2.7 }), offset({ x: -0.6, y: 3.6 })]} />
            <Circle modifiers={[foregroundStyle('#0A1222'), opacity(0.92), offset({ x: props.moonShadowShift * 8 })]} />
          </ZStack>
        </ZStack>
      </VStack>
      <VStack modifiers={[frame({ maxWidth: fill, maxHeight: fill, alignment: 'bottom' })]}>
        <HStack alignment="bottom" spacing={-4}>
          {trees.map((size, index) => (
            <RoundedRectangle
              key={`${index}-${size}`}
              cornerRadius={1}
              modifiers={[foregroundStyle('#03060C'), frame({ width: size, height: size }), rotationEffect(45), scaleEffect({ x: 0.62, y: 1.25 }), offset({ y: size / 2 })]}
            />
          ))}
        </HStack>
      </VStack>
      <VStack modifiers={[frame({ maxWidth: fill, maxHeight: fill, alignment: 'bottom' })]}>
        <Rectangle modifiers={[foregroundStyle('#03060C'), frame({ maxWidth: fill, minHeight: 5, maxHeight: 5 })]} />
      </VStack>
    </ZStack>
  );
  if (isSmall) {
    return (
      <ZStack modifiers={[skyBackground]}>
        {scene}
        <VStack alignment="leading" spacing={1} modifiers={[frame({ maxWidth: fill, maxHeight: fill, alignment: 'topLeading' }), padding({ top: 14, leading: 14, trailing: 14, bottom: 10 })]}>
          <Text modifiers={[font({ size: 12, weight: 'medium' }), foregroundStyle('#B7C4CD'), lineLimit(1), minimumScaleFactor(0.7), padding({ trailing: 26 })]}>{props.place}</Text>
          <Spacer />
          <Text modifiers={[font({ size: 32, design: 'serif' }), foregroundStyle('#EEF3F6')]}>{props.bestPercent}</Text>
          <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle('#EEF3F6'), lineLimit(1), minimumScaleFactor(0.7)]}>{props.title}</Text>
          <HStack spacing={5} modifiers={[padding({ top: 4 })]}>
            {props.nights.map((night) => (
              <VStack key={night.day} modifiers={[frame({ width: 8, height: 8 })]}>
                <Circle modifiers={[foregroundStyle(night.dotColor), frame({ width: night.dotSize / 3, height: night.dotSize / 3 })]} />
              </VStack>
            ))}
          </HStack>
        </VStack>
      </ZStack>
    );
  }
  return (
    <ZStack modifiers={[skyBackground]}>
      {scene}
      <HStack alignment="top" modifiers={[frame({ maxWidth: fill, maxHeight: fill, alignment: 'topLeading' }), padding({ top: 14, leading: 16, trailing: 14, bottom: 8 })]}>
        <VStack alignment="leading" spacing={2} modifiers={[frame({ width: 150, alignment: 'leading' })]}>
          <Text modifiers={[font({ size: 12, weight: 'medium' }), foregroundStyle('#B7C4CD'), lineLimit(1)]}>{props.place}</Text>
          <Text modifiers={[font({ size: 40, design: 'serif' }), foregroundStyle('#7CF5B4')]}>{props.bestPercent}</Text>
          <Text modifiers={[font({ size: 13, weight: 'semibold' }), foregroundStyle('#EEF3F6'), lineLimit(1), minimumScaleFactor(0.7)]}>{props.title}</Text>
          <Text modifiers={[font({ size: 12 }), foregroundStyle('#B7C4CD'), lineLimit(2), minimumScaleFactor(0.8)]}>{props.subtitle}</Text>
        </VStack>
        <Spacer />
        <VStack alignment="trailing" modifiers={[frame({ maxHeight: fill, alignment: 'bottomTrailing' })]}>
          <HStack spacing={6}>
            {props.nights.map((night) => (
              <VStack key={night.day} spacing={4}>
                <VStack modifiers={[frame({ width: 14, height: 14 })]}>
                  <Circle modifiers={[foregroundStyle(night.dotColor), frame({ width: night.dotSize / 2, height: night.dotSize / 2 })]} />
                </VStack>
                <Text modifiers={[font({ size: 9 }), foregroundStyle('#B7C4CD')]}>{night.day}</Text>
              </VStack>
            ))}
          </HStack>
        </VStack>
      </HStack>
    </ZStack>
  );
};

export default createWidget<AuroraWidgetProps>('AuroraWidget', AuroraWidget, {
  title: 'Aurora Tonight',
  subtitle: '',
  place: '',
  bestPercent: '–',
  moonPhase: 0,
  moonShadowShift: 0,
  auroraOpacity: 0.18,
  rayHeights: [],
  nights: [],
  sceneImage: '',
  smallSceneImage: '',
  moonImage: '',
});
