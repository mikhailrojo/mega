import { useEffect } from 'react';
import { Platform } from 'react-native';
import type { Alarm } from 'react-native-ios-alarmkit';
import type { AlarmLabels } from '../alarms/alarm-labels';
import { useStrings } from '../settings/SettingsProvider';
import { getLocalSunTimes } from '../sky/local-sun-times';
import ArkaWidget from './ArkaWidget';
import { getWidgetTimeline } from './widget-props';

const WIDGET_PLATFORM = 'ios';

type WidgetSyncProps = {
  alarms: Alarm[];
  alarmLabels: AlarmLabels;
};

export const WidgetSync = ({ alarms, alarmLabels }: WidgetSyncProps) => {
  const strings = useStrings();
  useEffect(() => {
    if (Platform.OS !== WIDGET_PLATFORM) {
      return;
    }
    const now = new Date();
    ArkaWidget.updateTimeline(getWidgetTimeline(alarms, alarmLabels, strings, now, getLocalSunTimes(now)));
  }, [alarms, alarmLabels, strings]);
  return null;
};
