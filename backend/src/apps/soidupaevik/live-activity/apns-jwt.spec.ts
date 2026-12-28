import { createPublicKey, createVerify, generateKeyPairSync } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { getApnsJwt, getPrivateKeyFromBase64 } from './apns-jwt.js';

const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const PRIVATE_KEY_PEM = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
const CREDENTIALS = { keyId: 'KEY1234567', teamId: 'TEAM123456', privateKey: PRIVATE_KEY_PEM };

const getDecodedPart = (part: string | undefined): Record<string, unknown> => JSON.parse(Buffer.from(part ?? '', 'base64url').toString('utf8'));

describe('getApnsJwt', () => {
  it('signs an ES256 token with the key id and team id', () => {
    const jwt = getApnsJwt(CREDENTIALS, 1_800_000_000_900);
    const [header, payload, signature] = jwt.split('.');
    expect(getDecodedPart(header)).toEqual({ alg: 'ES256', kid: 'KEY1234567' });
    expect(getDecodedPart(payload)).toEqual({ iss: 'TEAM123456', iat: 1_800_000_000 });
    const isValid = createVerify('SHA256')
      .update(`${header}.${payload}`)
      .verify({ key: createPublicKey(publicKey.export({ type: 'spki', format: 'pem' })), dsaEncoding: 'ieee-p1363' }, Buffer.from(signature ?? '', 'base64url'));
    expect(isValid).toBe(true);
  });
});

describe('getPrivateKeyFromBase64', () => {
  it('decodes a base64 encoded .p8 key', () => {
    expect(getPrivateKeyFromBase64(Buffer.from(PRIVATE_KEY_PEM).toString('base64'))).toBe(PRIVATE_KEY_PEM);
  });
});
