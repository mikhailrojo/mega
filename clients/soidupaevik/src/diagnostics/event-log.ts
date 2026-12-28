import { getStoredValue, setStoredValue } from '../storage/database';
import { getAppendedLog, type LoggedEvent } from './log-buffer';

const EVENT_LOG_KEY = 'event-log';

export type { LoggedEvent } from './log-buffer';

export const getEventLog = async (): Promise<LoggedEvent[]> => (await getStoredValue<LoggedEvent[]>(EVENT_LOG_KEY)) ?? [];

export const setEventLogged = async (message: string): Promise<undefined> => {
  await setStoredValue(EVENT_LOG_KEY, getAppendedLog(await getEventLog(), { at: Date.now(), message }));
  return undefined;
};
