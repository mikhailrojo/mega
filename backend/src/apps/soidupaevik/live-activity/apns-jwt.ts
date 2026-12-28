import { createPrivateKey, createSign } from 'node:crypto';
import type { ApnsCredentials } from './domain/live-activity.js';

const MS_PER_SECOND = 1000;
const JWT_ALGORITHM = 'ES256';
const SIGN_ALGORITHM = 'SHA256';
const SIGNATURE_ENCODING = 'ieee-p1363';

const toBase64Url = (value: string | Buffer): string => Buffer.from(value).toString('base64url');

export const getApnsJwt = (credentials: ApnsCredentials, now: number): string => {
  const header = toBase64Url(JSON.stringify({ alg: JWT_ALGORITHM, kid: credentials.keyId }));
  const payload = toBase64Url(JSON.stringify({ iss: credentials.teamId, iat: Math.floor(now / MS_PER_SECOND) }));
  const signature = createSign(SIGN_ALGORITHM)
    .update(`${header}.${payload}`)
    .sign({ key: createPrivateKey(credentials.privateKey), dsaEncoding: SIGNATURE_ENCODING });
  return `${header}.${payload}.${toBase64Url(signature)}`;
};

export const getPrivateKeyFromBase64 = (encodedKey: string): string => Buffer.from(encodedKey, 'base64').toString('utf8');
