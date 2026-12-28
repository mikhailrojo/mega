import { createSign } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const PACKAGE_NAME = 'com.firmandsteady.omaauto';
const SHOULD_COMMIT = process.argv.includes('--commit');
const API_URL = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE_NAME}`;
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPE = 'https://www.googleapis.com/auth/androidpublisher';
const TOKEN_LIFETIME_SECONDS = 3600;

const credentials = JSON.parse(readFileSync(`${homedir()}/.config/google-play/facebubble-play.json`, 'utf8'));
const metadataDirectory = join(import.meta.dirname, 'android');

const toBase64Url = (value) => Buffer.from(value).toString('base64url');

const getAccessToken = async () => {
  const now = Math.floor(Date.now() / 1000);
  const header = toBase64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = toBase64Url(
    JSON.stringify({ iss: credentials.client_email, scope: SCOPE, aud: TOKEN_URL, iat: now, exp: now + TOKEN_LIFETIME_SECONDS }),
  );
  const signature = createSign('RSA-SHA256').update(`${header}.${claims}`).sign(credentials.private_key);
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${header}.${claims}.${toBase64Url(signature)}`,
    }),
  });
  const tokenResponse = await response.json();
  if (!tokenResponse.access_token) {
    throw new Error(JSON.stringify(tokenResponse));
  }
  return tokenResponse.access_token;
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

const listings = readdirSync(metadataDirectory)
  .filter((fileName) => fileName.endsWith('.json'))
  .map((fileName) => ({
    language: fileName.replace(/\.json$/, ''),
    metadata: JSON.parse(readFileSync(join(metadataDirectory, fileName), 'utf8')),
  }));

const edit = await callPlay('/edits', 'POST', {});

const listingResults = await listings.reduce(async (previousResults, { language, metadata }) => {
  const listingResult = await callPlay(`/edits/${edit.id}/listings/${language}`, 'PUT', { language, ...metadata })
    .then(() => 'ok')
    .catch((error) => `FAILED ${error.message}`);
  return [...(await previousResults), `${language}: ${listingResult}`];
}, Promise.resolve([]));
console.log(listingResults.join('\n'));

if (SHOULD_COMMIT) {
  await callPlay(`/edits/${edit.id}:commit`, 'POST');
  console.log('committed');
} else {
  await callPlay(`/edits/${edit.id}:validate`, 'POST');
  await callPlay(`/edits/${edit.id}`, 'DELETE');
  console.log('validated, dry run: edit discarded, pass --commit to publish');
}
