import { createSign } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const PACKAGE_NAME = 'com.firmandsteady.omaauto';
const API_URL = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE_NAME}`;
const UPLOAD_URL = `https://androidpublisher.googleapis.com/upload/androidpublisher/v3/applications/${PACKAGE_NAME}`;
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPE = 'https://www.googleapis.com/auth/androidpublisher';
const TOKEN_LIFETIME_SECONDS = 3600;
const LANGUAGES = ['et', 'en-US', 'ru-RU', 'fi-FI', 'sv-SE'];
const SCREENSHOT_FOLDER_BY_LANGUAGE = { et: 'et', 'en-US': 'en', 'ru-RU': 'ru', 'fi-FI': 'en', 'sv-SE': 'en' };
const IMAGES = [
  { type: 'icon', file: 'icon-512.png' },
  { type: 'featureGraphic', file: 'feature-1024x500.png' },
];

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

const callPlay = async (url, method, body, contentType = 'application/json') => {
  const response = await fetch(url, { method, headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': contentType }, body });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`${method} ${url} -> ${response.status} ${text}`);
  }
  return text ? JSON.parse(text) : {};
};

const edit = await callPlay(`${API_URL}/edits`, 'POST', '{}');
await LANGUAGES.reduce(async (previous, language) => {
  await previous;
  await IMAGES.reduce(async (previousImage, image) => {
    await previousImage;
    await callPlay(`${API_URL}/edits/${edit.id}/listings/${language}/${image.type}`, 'DELETE');
    await callPlay(`${UPLOAD_URL}/edits/${edit.id}/listings/${language}/${image.type}?uploadType=media`, 'POST', readFileSync(join(import.meta.dirname, 'google-play', image.file)), 'image/png');
    console.log(`${language} ${image.type}: ok`);
  }, Promise.resolve());
  const folder = join(import.meta.dirname, 'screenshots', 'android', SCREENSHOT_FOLDER_BY_LANGUAGE[language]);
  await callPlay(`${API_URL}/edits/${edit.id}/listings/${language}/phoneScreenshots`, 'DELETE');
  await readdirSync(folder)
    .filter((file) => file.endsWith('.png'))
    .sort()
    .reduce(async (previousShot, file) => {
      await previousShot;
      await callPlay(`${UPLOAD_URL}/edits/${edit.id}/listings/${language}/phoneScreenshots?uploadType=media`, 'POST', readFileSync(join(folder, file)), 'image/png');
    }, Promise.resolve());
  console.log(`${language} phoneScreenshots: ok`);
}, Promise.resolve());
await callPlay(`${API_URL}/edits/${edit.id}:commit`, 'POST', '{}');
console.log('committed');
