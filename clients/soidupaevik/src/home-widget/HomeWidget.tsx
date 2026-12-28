import { Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, frame, lineLimit, minimumScaleFactor, widgetURL } from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';

export type HomeWidgetProps = {
  label: string;
  value: string;
  detail: string;
  action: string;
  url: string;
};

const HomeWidget = (props: HomeWidgetProps) => {
  'widget';
  const ink = '#FFFFFF';
  const muted = '#A9B3CC';
  const accent = '#8FB0FF';
  const background = '#16213A';
  return (
    <VStack
      alignment="leading"
      spacing={2}
      modifiers={[frame({ maxWidth: 10000, maxHeight: 10000, alignment: 'topLeading' }), containerBackground(background, 'widget'), widgetURL(props.url)]}
    >
      <Text modifiers={[font({ size: 13, weight: 'medium' }), foregroundStyle(muted), lineLimit(1)]}>{props.label}</Text>
      <Text modifiers={[font({ size: 30, weight: 'semibold' }), foregroundStyle(ink), lineLimit(1), minimumScaleFactor(0.6)]}>{props.value}</Text>
      <Text modifiers={[font({ size: 13 }), foregroundStyle(muted), lineLimit(1)]}>{props.detail}</Text>
      <Spacer />
      <Text modifiers={[font({ size: 14, weight: 'semibold' }), foregroundStyle(accent), lineLimit(1), minimumScaleFactor(0.8)]}>{props.action}</Text>
    </VStack>
  );
};

export default createWidget('HomeWidget', HomeWidget, { label: 'Oma Auto', value: '0 €', detail: '', action: 'Start trip', url: 'omaauto://start-trip' });
