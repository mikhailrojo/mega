import { createSign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';

const PACKAGE_NAME = 'com.firmandsteady.omaauto';
const API_URL = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE_NAME}`;
const UPLOAD_URL = `https://androidpublisher.googleapis.com/upload/androidpublisher/v3/applications/${PACKAGE_NAME}`;
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPE = 'https://www.googleapis.com/auth/androidpublisher';
const TOKEN_LIFETIME_SECONDS = 3600;
const TRACK = 'internal';
const BUNDLE_PATH = process.argv[2];
const RELEASE_STATUS = process.argv[3] ?? 'draft';
const RELEASE_NOTES = [
  { language: 'et', text: 'Esimene versioon: sõidupäevik ühe nupuga, kuu- ja aastaaruanne PDF-ina ja Excelisse, sõitude lisamine käsitsi.' },
  { language: 'en-US', text: 'First version: a trip log with one button, monthly and yearly reports as PDF or Excel, trips added by hand.' },
  { language: 'ru-RU', text: 'Первая версия: журнал поездок с одной кнопкой, отчёты за месяц и год в PDF и Excel, поездки вручную.' },
  { language: 'fi-FI', text: 'Ensimmäinen versio: ajopäiväkirja yhdellä painikkeella, kuukausi- ja vuosiraportit PDF:nä tai Exceliin, ajojen lisäys käsin.' },
  { language: 'sv-SE', text: 'Första versionen: körjournal med en knapp, månads- och årsrapporter som PDF eller Excel, resor för hand.' },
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
const bundle = await callPlay(`${UPLOAD_URL}/edits/${edit.id}/bundles?uploadType=media`, 'POST', readFileSync(BUNDLE_PATH), 'application/octet-stream');
console.log(`uploaded versionCode ${bundle.versionCode}`);
await callPlay(
  `${API_URL}/edits/${edit.id}/tracks/${TRACK}`,
  'PUT',
  JSON.stringify({ track: TRACK, releases: [{ name: `1.0.0 (${bundle.versionCode})`, versionCodes: [String(bundle.versionCode)], status: RELEASE_STATUS, releaseNotes: RELEASE_NOTES }] }),
);
await callPlay(`${API_URL}/edits/${edit.id}:commit`, 'POST', '{}');
console.log(`committed to ${TRACK} as ${RELEASE_STATUS}`);
