import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EXPO_PUSH_CHUNK_SIZE, EXPO_PUSH_TIMEOUT_MS, EXPO_PUSH_URL, EXPO_RECEIPTS_BATCH_SIZE, EXPO_RECEIPTS_URL } from './constants/push.constants.js';
import { PushErrorCode } from './constants/error-codes.js';
import type { ExpoPushReceipt, ExpoPushResponse, ExpoReceiptsResponse, PushMessage, SentPush } from './domain/push.js';

const JSON_CONTENT_TYPE = 'application/json';
const DEFAULT_SOUND = 'default';

const getChunks = <Item>(items: Item[], size: number): Item[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) => items.slice(index * size, (index + 1) * size));

@Injectable()
export class ExpoPushClient {
  constructor(private readonly configService: ConfigService) {}

  async setPushes(messages: PushMessage[]): Promise<SentPush[]> {
    const chunkResults = await Promise.all(getChunks(messages, EXPO_PUSH_CHUNK_SIZE).map((chunk) => this.setChunkPushes(chunk)));
    return chunkResults.flat();
  }

  async getReceipts(ticketIds: string[]): Promise<Map<string, ExpoPushReceipt>> {
    const chunkReceipts = await Promise.all(getChunks(ticketIds, EXPO_RECEIPTS_BATCH_SIZE).map((chunk) => this.getChunkReceipts(chunk)));
    return new Map(chunkReceipts.flat());
  }

  private async setChunkPushes(messages: PushMessage[]): Promise<SentPush[]> {
    const response = await this.postJson(
      EXPO_PUSH_URL,
      messages.map((message) => ({ to: message.pushToken, title: message.title, body: message.body, data: message.data ?? {}, sound: DEFAULT_SOUND })),
    );
    const body: ExpoPushResponse = await response.json();
    return messages.map((message, index) => ({ message, ticket: body.data?.at(index) }));
  }

  private async getChunkReceipts(ticketIds: string[]): Promise<[string, ExpoPushReceipt][]> {
    const response = await this.postJson(EXPO_RECEIPTS_URL, { ids: ticketIds });
    const body: ExpoReceiptsResponse = await response.json();
    return Object.entries(body.data ?? {});
  }

  private async postJson(url: string, payload: unknown): Promise<Response> {
    const accessToken = this.configService.get<string>('EXPO_ACCESS_TOKEN');
    const response = await fetch(url, {
      method: 'POST',
      signal: AbortSignal.timeout(EXPO_PUSH_TIMEOUT_MS),
      headers: {
        'Content-Type': JSON_CONTENT_TYPE,
        Accept: JSON_CONTENT_TYPE,
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error(`${PushErrorCode.PUSH_SEND_FAILED} ${response.status}`);
    }
    return response;
  }
}
