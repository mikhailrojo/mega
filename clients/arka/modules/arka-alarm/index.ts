import { NativeModule, requireOptionalNativeModule } from 'expo';

export type NativeAlarm = {
  id: string;
  hour: number;
  minute: number;
  weekdays: string[];
  triggerAtMillis: number;
};

export type NativeAlarmRequest = {
  id: string;
  hour: number;
  minute: number;
  weekdays: string[];
  soundPath: string;
  title: string;
  stopLabel: string;
};

type PermissionResponse = { granted: boolean };

type ArkaAlarmEvents = {
  onAlarmsChange: () => void;
};

declare class ArkaAlarmModule extends NativeModule<ArkaAlarmEvents> {
  getCanScheduleExactAlarms(): boolean;
  requestNotificationPermissions(): Promise<PermissionResponse>;
  scheduleAlarm(request: NativeAlarmRequest): Promise<NativeAlarm>;
  cancelAlarm(alarmId: string): Promise<undefined>;
  getAlarms(): Promise<NativeAlarm[]>;
}

export const ArkaAlarm = requireOptionalNativeModule<ArkaAlarmModule>('ArkaAlarm');
