import { createSign } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const PACKAGE_NAME = 'com.ordbok.app';
const SHOULD_COMMIT = process.argv.includes('--commit');
const API_URL = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE_NAME}`;
const UPLOAD_URL = `https://androidpublisher.googleapis.com/upload/androidpublisher/v3/applications/${PACKAGE_NAME}`;
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPE = 'https://www.googleapis.com/auth/androidpublisher';
const TOKEN_LIFETIME_SECONDS = 3600;
const DEFAULT_LANGUAGE = 'en-US';
const SCREENSHOT_LANGUAGE_BY_PLAY_LANGUAGE = { 'en-US': 'en', 'ru-RU': 'ru', ar: 'ar' };
const PNG = 'image/png';

const credentials = JSON.parse(readFileSync(`${homedir()}/.config/google-play/facebubble-play.json`, 'utf8'));
const metadataDirectory = join(import.meta.dirname, 'android');
const graphicsDirectory = join(import.meta.dirname, 'screenshots', 'android-graphics');
const screenshotsDirectory = join(import.meta.dirname, 'screenshots', 'android');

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

const uploadImage = async (editId, language, imageType, filePath) => {
  const response = await fetch(`${UPLOAD_URL}/edits/${editId}/listings/${language}/${imageType}?uploadType=media`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': PNG },
    body: readFileSync(filePath),
  });
  if (!response.ok) {
    throw new Error(`upload ${language}/${imageType} -> ${response.status} ${await response.text()}`);
  }
};

const replaceImages = async (editId, language, imageType, filePaths) => {
  await callPlay(`/edits/${editId}/listings/${language}/${imageType}`, 'DELETE');
  await filePaths.reduce(async (previousUpload, filePath) => {
    await previousUpload;
    await uploadImage(editId, language, imageType, filePath);
  }, Promise.resolve());
  return `${language} ${imageType}: ${filePaths.length}`;
};

const listings = readdirSync(metadataDirectory)
  .filter((fileName) => fileName.endsWith('.json'))
  .map((fileName) => ({
    language: fileName.replace(/\.json$/, ''),
    metadata: JSON.parse(readFileSync(join(metadataDirectory, fileName), 'utf8')),
  }));

const edit = await callPlay('/edits', 'POST', {});

const listingResults = await listings.reduce(async (previousResults, { language, metadata }) => {
  const result = await callPlay(`/edits/${edit.id}/listings/${language}`, 'PUT', { language, ...metadata })
    .then(() => 'ok')
    .catch((error) => `FAILED ${error.message}`);
  return [...(await previousResults), `${language}: ${result}`];
}, Promise.resolve([]));
console.log(listingResults.join('\n'));

const imageResults = [
  await replaceImages(edit.id, DEFAULT_LANGUAGE, 'icon', [join(graphicsDirectory, 'icon.png')]),
  await replaceImages(edit.id, DEFAULT_LANGUAGE, 'featureGraphic', [join(graphicsDirectory, 'feature-graphic.png')]),
  ...(await Object.entries(SCREENSHOT_LANGUAGE_BY_PLAY_LANGUAGE).reduce(async (previousResults, [language, screenshotLanguage]) => {
    const directory = join(screenshotsDirectory, screenshotLanguage);
    const filePaths = existsSync(directory)
      ? readdirSync(directory).filter((fileName) => fileName.endsWith('.png')).sort().map((fileName) => join(directory, fileName))
      : [];
    return [...(await previousResults), await replaceImages(edit.id, language, 'phoneScreenshots', filePaths)];
  }, Promise.resolve([]))),
];
console.log(imageResults.join('\n'));

if (SHOULD_COMMIT) {
  await callPlay(`/edits/${edit.id}:commit`, 'POST');
  console.log('committed');
} else {
  await callPlay(`/edits/${edit.id}:validate`, 'POST');
  await callPlay(`/edits/${edit.id}`, 'DELETE');
  console.log('validated, dry run: edit discarded, pass --commit to publish');
}
