import { useEffect } from 'react';
import { Platform } from 'react-native';
import { useSnapshot } from '../hooks/use-snapshot';
import { useStrings } from '../settings/SettingsProvider';
import VoogridWidget from './VoogridWidget';
import { getWidgetTimeline } from './widget-props';

const WIDGET_PLATFORM = 'ios';

export const WidgetSync = () => {
  const { data: snapshot } = useSnapshot();
  const strings = useStrings();
  useEffect(() => {
    if (Platform.OS !== WIDGET_PLATFORM || !snapshot) {
      return;
    }
    VoogridWidget.updateTimeline(getWidgetTimeline(snapshot, strings, new Date()));
  }, [snapshot, strings]);
  return null;
};
