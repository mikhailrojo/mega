import { describe, expect, it } from 'vitest';
import { getFailedTickets, getReceiptsOutcome, getUnregisteredTokens } from './push-tickets.js';
import type { ExpoPushReceipt, PushMessage, SentPush } from './domain/push.js';

const getMessage = (pushToken: string): PushMessage => ({ deviceUuid: `device-${pushToken}`, pushToken, dedupeKey: 'night:2026-12-25', title: 'Title', body: 'Body' });

const sentPushes: SentPush[] = [
  { message: getMessage('ok-token'), ticket: { status: 'ok', id: 'ticket-ok' } },
  { message: getMessage('gone-token'), ticket: { status: 'error', message: 'gone', details: { error: 'DeviceNotRegistered' } } },
  { message: getMessage('bad-token'), ticket: { status: 'error', message: 'credentials', details: { error: 'InvalidCredentials' } } },
  { message: getMessage('missing-ticket'), ticket: undefined },
];

describe('getUnregisteredTokens', () => {
  it('returns only tokens Expo reports as no longer registered', () => {
    expect(getUnregisteredTokens(sentPushes)).toEqual(['gone-token']);
  });
});

describe('getFailedTickets', () => {
  it('returns errors other than unregistered devices', () => {
    expect(getFailedTickets(sentPushes)).toEqual(['InvalidCredentials']);
  });
});

describe('getReceiptsOutcome', () => {
  const deliveries = [
    { appId: 'virmalised', ticketId: 'delivered', pushToken: 'token-a' },
    { appId: 'virmalised', ticketId: 'bad-device-token', pushToken: 'token-b' },
    { appId: 'virmalised', ticketId: 'unregistered', pushToken: 'token-c' },
    { appId: 'virmalised', ticketId: 'not-ready', pushToken: 'token-d' },
  ];
  const receipts = new Map<string, ExpoPushReceipt>([
    ['delivered', { status: 'ok' }],
    ['bad-device-token', { status: 'error', message: 'APNs failed', details: { error: 'DeveloperError' } }],
    ['unregistered', { status: 'error', message: 'Not registered', details: { error: 'DeviceNotRegistered' } }],
  ]);

  it('reports every failed receipt with its reason', () => {
    expect(getReceiptsOutcome(deliveries, receipts).failedReceipts).toEqual([
      { appId: 'virmalised', error: 'DeveloperError', message: 'APNs failed' },
      { appId: 'virmalised', error: 'DeviceNotRegistered', message: 'Not registered' },
    ]);
  });

  it('deactivates only tokens whose receipt says the device is gone', () => {
    expect(getReceiptsOutcome(deliveries, receipts).unregisteredTokens).toEqual(['token-c']);
  });
});
