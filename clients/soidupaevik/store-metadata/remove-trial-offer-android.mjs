import { createSign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';

const PACKAGE_NAME = 'com.firmandsteady.omaauto';
const API_URL = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE_NAME}`;
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPE = 'https://www.googleapis.com/auth/androidpublisher';
const TOKEN_LIFETIME_SECONDS = 3600;
const SUBSCRIPTION_ID = 'com.firmandsteady.omaauto.pro';
const BASE_PLAN_IDS = ['monthly', 'yearly'];
const TRIAL_OFFER_ID = 'free-trial-7d';
const ACTIVE_STATE = 'ACTIVE';

const credentials = JSON.parse(readFileSync(`${homedir()}/.config/google-play/facebubble-play.json`, 'utf8'));
const toBase64Url = (value) => Buffer.from(value).toString('base64url');

const getAccessToken = async () => {
  const now = Math.floor(Date.now() / 1000);
  const header = toBase64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = toBase64Url(JSON.stringify({ iss: credentials.client_email, scope: SCOPE, aud: TOKEN_URL, iat: now, exp: now + TOKEN_LIFETIME_SECONDS }));
  const signature = createSign('RSA-SHA256').update(`${header}.${claims}`).sign(credentials.private_key);
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${header}.${claims}.${toBase64Url(signature)}` }),
  });
  return (await response.json()).access_token;
};

const accessToken = await getAccessToken();

const callPlay = async (path, method = 'GET', body = undefined) => {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`${method} ${path} -> ${response.status} ${text}`);
  }
  return text ? JSON.parse(text) : {};
};

await BASE_PLAN_IDS.reduce(async (previous, basePlanId) => {
  await previous;
  const offerPath = `/subscriptions/${SUBSCRIPTION_ID}/basePlans/${basePlanId}/offers/${TRIAL_OFFER_ID}`;
  const offer = await callPlay(offerPath).catch(() => null);
  if (offer === null) {
    console.log(`${basePlanId}: no trial offer`);
    return;
  }
  if (offer.state === ACTIVE_STATE) {
    await callPlay(`${offerPath}:deactivate`, 'POST', {});
  }
  await callPlay(offerPath, 'DELETE').catch((error) => console.log(`${basePlanId}: delete skipped (${String(error).slice(0, 120)})`));
  const left = await callPlay(offerPath).catch(() => null);
  console.log(`${basePlanId}: trial offer ${left === null ? 'deleted' : `state ${left.state}`}`);
}, Promise.resolve());
