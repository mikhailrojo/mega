import { createPrivateKey, createSign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';

const KEY_ID = 'XSJ965C4L5';
const ISSUER_ID = '05442d0e-0a2f-4ab2-bb94-66ce6dcbc9aa';
const TOKEN_LIFETIME_SECONDS = 1200;
const API_URL = 'https://api.appstoreconnect.apple.com';

const privateKey = createPrivateKey(readFileSync(`${homedir()}/.appstoreconnect/private_keys/AuthKey_${KEY_ID}.p8`));
const toBase64Url = (value) => Buffer.from(value).toString('base64url');

const getToken = () => {
  const now = Math.floor(Date.now() / 1000);
  const header = toBase64Url(JSON.stringify({ alg: 'ES256', kid: KEY_ID, typ: 'JWT' }));
  const payload = toBase64Url(JSON.stringify({ iss: ISSUER_ID, iat: now, exp: now + TOKEN_LIFETIME_SECONDS, aud: 'appstoreconnect-v1' }));
  const signature = createSign('SHA256').update(`${header}.${payload}`).sign({ key: privateKey, dsaEncoding: 'ieee-p1363' });
  return `${header}.${payload}.${toBase64Url(signature)}`;
};

export const callApi = async (path, method = 'GET', body = undefined) => {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: { Authorization: `Bearer ${getToken()}`, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`${method} ${path} -> ${response.status} ${text}`);
  }
  return text ? JSON.parse(text) : {};
};
