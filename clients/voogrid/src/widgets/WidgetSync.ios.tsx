import { useEffect } from 'react';
import { useSnapshot } from '../hooks/use-snapshot';
import { useStrings } from '../settings/SettingsProvider';
import VoogridWidget from './VoogridWidget';
import { getWidgetTimeline } from './widget-props';

export const WidgetSync = () => {
  const { data: snapshot } = useSnapshot();
  const strings = useStrings();
  useEffect(() => {
    if (!snapshot) {
      return;
    }
    VoogridWidget.updateTimeline(getWidgetTimeline(snapshot, strings, new Date()));
  }, [snapshot, strings]);
  return null;
};
