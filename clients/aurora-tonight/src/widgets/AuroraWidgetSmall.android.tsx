import { Box, Column, Image, Row, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, padding, paddingAll, size } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { AuroraWidgetProps } from './AuroraWidget';

const AuroraWidgetSmall = (props: AuroraWidgetProps) => {
  'widget';
  const backgroundColor = '#0F1A33';
  const textColor = '#EEF3F6';
  const mutedColor = '#B7C4CD';
  const moonSize = 30;
  const dotSlotSize = 9;
  const dotScale = 0.35;
  const nightColumnWidth = 13;
  return (
    <Box modifiers={[fillMaxSize(), cornerRadius(24), background(backgroundColor)]}>
      {props.smallSceneImage ? <Image source={{ uri: props.smallSceneImage }} contentScale="crop" modifiers={[fillMaxSize()]} /> : null}
      <Box modifiers={[fillMaxSize(), paddingAll(8)]} contentAlignment="topEnd">
        {props.moonImage ? <Image source={{ uri: props.moonImage }} modifiers={[size(moonSize, moonSize)]} /> : null}
      </Box>
      <Box modifiers={[fillMaxSize(), padding(14, 14, 40, 0)]} contentAlignment="topStart">
        <Text color={mutedColor} maxLines={1} style={{ fontSize: 12, fontWeight: '500' }}>
          {props.place}
        </Text>
      </Box>
      <Box modifiers={[fillMaxSize(), padding(14, 0, 14, 12)]} contentAlignment="bottomStart">
        <Column>
          <Text color={textColor} style={{ fontSize: 32 }}>
            {props.bestPercent}
          </Text>
          <Text color={textColor} maxLines={1} style={{ fontSize: 12, fontWeight: '600' }}>
            {props.title}
          </Text>
          <Row>
            {props.nights.map((night) => {
              const dotSize = Math.max(Math.round(night.dotSize * dotScale), 3);
              return (
                <Box key={night.day} modifiers={[size(nightColumnWidth, dotSlotSize)]} contentAlignment="centerStart">
                  <Box modifiers={[size(dotSize, dotSize), cornerRadius(dotSize / 2), background(night.dotColor)]} />
                </Box>
              );
            })}
          </Row>
        </Column>
      </Box>
    </Box>
  );
};

export default createWidget<AuroraWidgetProps>('AuroraWidgetSmall', AuroraWidgetSmall, {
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
