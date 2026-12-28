import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { connect } from 'node:http2';
import { getApnsJwt, getPrivateKeyFromBase64 } from './apns-jwt.js';
import {
  APNS_HOSTS,
  APNS_JWT_LIFETIME_MS,
  APNS_REQUEST_TIMEOUT_MS,
  LIVE_ACTIVITY_PRIORITY,
  LIVE_ACTIVITY_PUSH_TYPE,
  LIVE_ACTIVITY_TOPIC,
} from './constants/live-activity.constants.js';
import type { LiveActivityStartPayload } from './apns-payload.js';
import type { ApnsCredentials, ApnsSendResult, LiveActivityEnvironment } from './domain/live-activity.js';

type CachedJwt = {
  token: string;
  createdAt: number;
};

const APNS_KEY_ID_ENV = 'APNS_KEY_ID';
const APNS_TEAM_ID_ENV = 'APNS_TEAM_ID';
const APNS_PRIVATE_KEY_ENV = 'APNS_PRIVATE_KEY';

const getReason = (body: string): string | null => {
  if (body === '') {
    return null;
  }
  try {
    const parsedBody: { reason?: string } = JSON.parse(body);
    return parsedBody.reason ?? null;
  } catch {
    return body;
  }
};

@Injectable()
export class ApnsClient {
  private cachedJwt: CachedJwt | null = null;

  constructor(private readonly configService: ConfigService) {}

  getIsConfigured(): boolean {
    return this.getCredentials() !== null;
  }

  async setStartPush(token: string, environment: LiveActivityEnvironment, payload: LiveActivityStartPayload): Promise<ApnsSendResult> {
    const credentials = this.getCredentials();
    if (credentials === null) {
      return { status: 0, reason: 'not configured' };
    }
    const jwt = this.getJwt(credentials, Date.now());
    return new Promise<ApnsSendResult>((resolve, reject) => {
      const session = connect(APNS_HOSTS[environment]);
      session.on('error', reject);
      const request = session.request({
        ':method': 'POST',
        ':path': `/3/device/${token}`,
        authorization: `bearer ${jwt}`,
        'apns-topic': LIVE_ACTIVITY_TOPIC,
        'apns-push-type': LIVE_ACTIVITY_PUSH_TYPE,
        'apns-priority': LIVE_ACTIVITY_PRIORITY,
      });
      request.setTimeout(APNS_REQUEST_TIMEOUT_MS, () => {
        request.close();
        session.close();
        reject(new Error('APNs request timed out'));
      });
      const chunks: Buffer[] = [];
      const state = { status: 0 };
      request.on('response', (headers) => {
        state.status = Number(headers[':status'] ?? 0);
      });
      request.on('data', (chunk: Buffer) => chunks.push(chunk));
      request.on('end', () => {
        session.close();
        resolve({ status: state.status, reason: getReason(Buffer.concat(chunks).toString('utf8')) });
      });
      request.on('error', (error) => {
        session.close();
        reject(error);
      });
      request.end(JSON.stringify(payload));
    });
  }

  private getCredentials(): ApnsCredentials | null {
    const keyId = this.configService.get<string>(APNS_KEY_ID_ENV) ?? '';
    const teamId = this.configService.get<string>(APNS_TEAM_ID_ENV) ?? '';
    const encodedKey = this.configService.get<string>(APNS_PRIVATE_KEY_ENV) ?? '';
    if (keyId === '' || teamId === '' || encodedKey === '') {
      return null;
    }
    return { keyId, teamId, privateKey: getPrivateKeyFromBase64(encodedKey) };
  }

  private getJwt(credentials: ApnsCredentials, now: number): string {
    if (this.cachedJwt !== null && now - this.cachedJwt.createdAt < APNS_JWT_LIFETIME_MS) {
      return this.cachedJwt.token;
    }
    const token = getApnsJwt(credentials, now);
    this.cachedJwt = { token, createdAt: now };
    return token;
  }
}
