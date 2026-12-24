import { AlarmErrorCode } from './alarm-scheduler';
import type { Strings } from '../i18n/strings';

export const getAlarmErrorMessage = (error: unknown, strings: Strings): string => {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const messages: Record<AlarmErrorCode, string> = {
    [AlarmErrorCode.NOT_SUPPORTED]: strings.alarmNotSupported,
    [AlarmErrorCode.NOT_AUTHORIZED]: strings.alarmNotAuthorized,
    [AlarmErrorCode.NOT_SCHEDULED]: strings.alarmNotScheduled,
  };
  return Object.entries(messages).find(([code]) => code === errorMessage)?.[1] ?? strings.alarmNotScheduled;
};
