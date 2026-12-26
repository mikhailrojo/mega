import { describe, expect, it } from 'vitest';
import { getAlarmFromNative, getFilePath } from './native-alarm';

describe('getAlarmFromNative', () => {
  it('maps a one-time alarm to a scheduled relative alarm without weekdays', () => {
    expect(getAlarmFromNative({ id: 'a1', hour: 7, minute: 30, weekdays: [], triggerAtMillis: 0 })).toEqual({
      id: 'a1',
      state: 'scheduled',
      countdownDuration: null,
      schedule: { type: 'relative', hour: 7, minute: 30 },
    });
  });

  it('keeps known weekdays and drops unknown ones', () => {
    expect(
      getAlarmFromNative({ id: 'a2', hour: 6, minute: 0, weekdays: ['monday', 'funday', 'friday'], triggerAtMillis: 0 })
        .schedule,
    ).toEqual({ type: 'relative', hour: 6, minute: 0, weekdays: ['monday', 'friday'] });
  });
});

describe('getFilePath', () => {
  it('strips the file scheme and decodes the path', () => {
    expect(getFilePath('file:///data/user/0/com.arkaalarm.app/files/Sounds/My%20song.wav')).toBe(
      '/data/user/0/com.arkaalarm.app/files/Sounds/My song.wav',
    );
  });

  it('keeps a plain path as it is', () => {
    expect(getFilePath('/data/sounds/a.wav')).toBe('/data/sounds/a.wav');
  });
});
