const MS_PER_MINUTE = 60000;

export const getActivityMinutesText = (startedAt: number, now: number, minutesLabel: string): string =>
  `${Math.max(0, Math.round((now - startedAt) / MS_PER_MINUTE))} ${minutesLabel}`;
