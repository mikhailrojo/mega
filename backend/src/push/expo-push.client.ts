import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EXPO_DEVICE_NOT_REGISTERED, EXPO_PUSH_CHUNK_SIZE, EXPO_PUSH_TIMEOUT_MS, EXPO_PUSH_URL } from './constants/push.constants.js';
import { PushErrorCode } from './constants/error-codes.js';
import type { ExpoPushResponse, PushMessage } from './domain/push.js';

const JSON_CONTENT_TYPE = 'application/json';
const DEFAULT_SOUND = 'default';

const getChunks = <Item>(items: Item[], size: number): Item[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) => items.slice(index * size, (index + 1) * size));

@Injectable()
export class ExpoPushClient {
  constructor(private readonly configService: ConfigService) {}

  async getUnregisteredTokens(messages: PushMessage[]): Promise<string[]> {
    const chunkResults = await Promise.all(getChunks(messages, EXPO_PUSH_CHUNK_SIZE).map((chunk) => this.getChunkUnregisteredTokens(chunk)));
    return chunkResults.flat();
  }

  private async getChunkUnregisteredTokens(messages: PushMessage[]): Promise<string[]> {
    const accessToken = this.configService.get<string>('EXPO_ACCESS_TOKEN');
    const response = await fetch(EXPO_PUSH_URL, {
      method: 'POST',
      signal: AbortSignal.timeout(EXPO_PUSH_TIMEOUT_MS),
      headers: {
        'Content-Type': JSON_CONTENT_TYPE,
        Accept: JSON_CONTENT_TYPE,
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify(
        messages.map((message) => ({ to: message.pushToken, title: message.title, body: message.body, data: message.data ?? {}, sound: DEFAULT_SOUND })),
      ),
    });
    if (!response.ok) {
      throw new Error(`${PushErrorCode.PUSH_SEND_FAILED} ${response.status}`);
    }
    const body: ExpoPushResponse = await response.json();
    return (body.data ?? []).reduce<string[]>((unregisteredTokens, ticket, index) => {
      const pushToken = messages.at(index)?.pushToken;
      return ticket.details?.error === EXPO_DEVICE_NOT_REGISTERED && pushToken ? [...unregisteredTokens, pushToken] : unregisteredTokens;
    }, []);
  }
}
