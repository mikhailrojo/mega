import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { TelegramClient } from '../telegram/telegram.client.js';
import type { EventRecord } from './event-input.js';
import { LiveEventsService } from './live-events.service.js';
import { getLiveEventsText } from './live-events-text.js';

const EVENT: EventRecord = {
  appId: 'soidupaevik',
  deviceUuid: 'b5576f00-0000-4000-8000-000000000000',
  type: 'app_open',
  payload: {},
  platform: 'android',
  appVersion: '1.0.0',
  country: 'EE',
};

describe('getLiveEventsText', () => {
  it('names the device and lists what the person did', () => {
    const events = [EVENT, EVENT, { ...EVENT, type: 'trip_saved', payload: { source: 'manual', km: 12, counted: true } }];
    expect(getLiveEventsText('Oma Auto', events, true)).toBe(
      ['Oma Auto · Android · 🇪🇪 EE · 1.0.0 · b5576f', 'Новый пользователь', '- открыл приложение ×2', '- поездка сохранена (кнопкой, 12 км)'].join('\n'),
    );
  });

  it('stays silent when only permission hints happened', () => {
    expect(getLiveEventsText('Oma Auto', [{ ...EVENT, type: 'permission_offer_shown' }], false)).toBeNull();
  });
});

describe('LiveEventsService', () => {
  const setMessage = vi.fn<TelegramClient['setMessage']>().mockResolvedValue(true);

  beforeEach(() => {
    vi.useFakeTimers();
    setMessage.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('sends one message per device for the events of 30 seconds', async () => {
    const service = new LiveEventsService({ setMessage } as unknown as TelegramClient);
    service.setLiveEvent(EVENT, true);
    service.setLiveEvent({ ...EVENT, type: 'report_opened' }, false);
    service.setLiveEvent({ ...EVENT, deviceUuid: 'aaaaaa00-0000-4000-8000-000000000000' }, false);
    expect(setMessage).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(setMessage).toHaveBeenCalledTimes(2);
    expect(setMessage.mock.calls.at(0)?.at(0)).toContain('Новый пользователь\n- открыл приложение\n- открыл отчёты');
  });

  it('ignores other apps', async () => {
    const service = new LiveEventsService({ setMessage } as unknown as TelegramClient);
    service.setLiveEvent({ ...EVENT, appId: 'arka' }, true);
    await vi.advanceTimersByTimeAsync(30_000);
    expect(setMessage).not.toHaveBeenCalled();
  });
});
