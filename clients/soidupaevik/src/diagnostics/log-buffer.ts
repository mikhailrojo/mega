const MAX_LOGGED_EVENTS = 100;

export type LoggedEvent = {
  at: number;
  message: string;
};

export const getAppendedLog = (log: LoggedEvent[], event: LoggedEvent): LoggedEvent[] => [...log, event].slice(-MAX_LOGGED_EVENTS);
