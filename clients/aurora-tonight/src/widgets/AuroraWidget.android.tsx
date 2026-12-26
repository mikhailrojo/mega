import { Box, Column, Image, Row, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, padding, paddingAll, size, width } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { AuroraWidgetProps } from './AuroraWidget';

const AuroraWidget = (props: AuroraWidgetProps) => {
  'widget';
  const backgroundColor = '#0F1A33';
  const textColor = '#EEF3F6';
  const mutedColor = '#B7C4CD';
  const accentColor = '#7CF5B4';
  const moonSize = 30;
  const textColumnWidth = 170;
  const dotSlotSize = 14;
  const dotScale = 0.6;
  const nightColumnWidth = 24;
  return (
    <Box modifiers={[fillMaxSize(), cornerRadius(24), background(backgroundColor)]}>
      {props.sceneImage ? <Image source={{ uri: props.sceneImage }} contentScale="crop" modifiers={[fillMaxSize()]} /> : null}
      <Box modifiers={[fillMaxSize(), paddingAll(8)]} contentAlignment="topEnd">
        {props.moonImage ? <Image source={{ uri: props.moonImage }} modifiers={[size(moonSize, moonSize)]} /> : null}
      </Box>
      <Column modifiers={[width(textColumnWidth), padding(16, 14, 0, 0)]}>
        <Text color={mutedColor} maxLines={1} style={{ fontSize: 12, fontWeight: '500' }}>
          {props.place}
        </Text>
        <Text color={accentColor} style={{ fontSize: 36 }}>
          {props.bestPercent}
        </Text>
        <Text color={textColor} maxLines={1} style={{ fontSize: 13, fontWeight: '600' }}>
          {props.title}
        </Text>
        <Text color={mutedColor} maxLines={2} style={{ fontSize: 12 }}>
          {props.subtitle}
        </Text>
      </Column>
      <Box modifiers={[fillMaxSize(), padding(0, 0, 12, 10)]} contentAlignment="bottomEnd">
        <Row>
          {props.nights.map((night) => {
            const dotSize = Math.round(night.dotSize * dotScale);
            return (
              <Column key={night.day} modifiers={[width(nightColumnWidth)]} horizontalAlignment="center">
                <Box modifiers={[size(dotSlotSize, dotSlotSize)]} contentAlignment="center">
                  <Box modifiers={[size(dotSize, dotSize), cornerRadius(dotSize / 2), background(night.dotColor)]} />
                </Box>
                <Text color={mutedColor} style={{ fontSize: 9 }}>
                  {night.day}
                </Text>
              </Column>
            );
          })}
        </Row>
      </Box>
    </Box>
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
