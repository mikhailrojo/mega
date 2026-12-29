import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { APPS } from '../apps-registry/apps-registry.constants.js';
import { TelegramClient } from '../telegram/telegram.client.js';
import type { EventRecord } from './event-input.js';
import { getLiveEventsText } from './live-events-text.js';

const GROUPING_DELAY_MS = 30_000;

type PendingEvents = {
  events: EventRecord[];
  isNewDevice: boolean;
  timer: NodeJS.Timeout;
};

@Injectable()
export class LiveEventsService implements OnModuleDestroy {
  private readonly pendingEvents = new Map<string, PendingEvents>();

  constructor(private readonly telegramClient: TelegramClient) {}

  setLiveEvent(event: EventRecord, isNewDevice: boolean): undefined {
    if (APPS[event.appId]?.liveEventsLabel === undefined) {
      return undefined;
    }
    const key = `${event.appId}:${event.deviceUuid}`;
    const pending = this.pendingEvents.get(key);
    this.pendingEvents.set(key, {
      events: [...(pending?.events ?? []), event],
      isNewDevice: isNewDevice || pending?.isNewDevice === true,
      timer: pending?.timer ?? setTimeout(() => void this.setPendingSent(key), GROUPING_DELAY_MS),
    });
    return undefined;
  }

  async onModuleDestroy(): Promise<undefined> {
    await Promise.all([...this.pendingEvents.keys()].map((key) => this.setPendingSent(key)));
    return undefined;
  }

  private async setPendingSent(key: string): Promise<undefined> {
    const pending = this.pendingEvents.get(key);
    if (pending === undefined) {
      return undefined;
    }
    clearTimeout(pending.timer);
    this.pendingEvents.delete(key);
    const appLabel = APPS[pending.events.at(0)?.appId ?? '']?.liveEventsLabel ?? '';
    const text = getLiveEventsText(appLabel, pending.events, pending.isNewDevice);
    if (text !== null) {
      await this.telegramClient.setMessage(text);
    }
    return undefined;
  }
}
