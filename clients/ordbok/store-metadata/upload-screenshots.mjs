import { createHash, createPrivateKey, createSign } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const KEY_ID = 'XSJ965C4L5';
const ISSUER_ID = '05442d0e-0a2f-4ab2-bb94-66ce6dcbc9aa';
const APP_ID = '6846725926';
const STORE_LOCALE_BY_LANGUAGE = { en: 'en-US', ru: 'ru', ar: 'ar-SA' };
const TOKEN_LIFETIME_SECONDS = 1200;
const API_URL = 'https://api.appstoreconnect.apple.com';
const EDITABLE_STATES = ['PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED'];
const DISPLAY_TYPE_BY_DEVICE = { iphone: 'APP_IPHONE_67', ipad: 'APP_IPAD_PRO_3GEN_129' };

const privateKey = createPrivateKey(readFileSync(`${homedir()}/.appstoreconnect/private_keys/AuthKey_${KEY_ID}.p8`));
const screenshotsDirectory = join(import.meta.dirname, 'screenshots');

const toBase64Url = (value) => Buffer.from(value).toString('base64url');

const getToken = () => {
  const now = Math.floor(Date.now() / 1000);
  const header = toBase64Url(JSON.stringify({ alg: 'ES256', kid: KEY_ID, typ: 'JWT' }));
  const payload = toBase64Url(
    JSON.stringify({ iss: ISSUER_ID, iat: now, exp: now + TOKEN_LIFETIME_SECONDS, aud: 'appstoreconnect-v1' }),
  );
  const signature = createSign('SHA256')
    .update(`${header}.${payload}`)
    .sign({ key: privateKey, dsaEncoding: 'ieee-p1363' });
  return `${header}.${payload}.${toBase64Url(signature)}`;
};

const callApi = async (path, method = 'GET', body = undefined) => {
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

const getScreenshotSet = async (localizationId, displayType) => {
  const sets = await callApi(`/v1/appStoreVersionLocalizations/${localizationId}/appScreenshotSets?limit=50`);
  const existingSet = sets.data.find((set) => set.attributes.screenshotDisplayType === displayType);
  if (existingSet) {
    const screenshots = await callApi(`/v1/appScreenshotSets/${existingSet.id}/appScreenshots?limit=50`);
    await Promise.all(screenshots.data.map((screenshot) => callApi(`/v1/appScreenshots/${screenshot.id}`, 'DELETE')));
    return existingSet;
  }
  const createdSet = await callApi('/v1/appScreenshotSets', 'POST', {
    data: {
      type: 'appScreenshotSets',
      attributes: { screenshotDisplayType: displayType },
      relationships: { appStoreVersionLocalization: { data: { type: 'appStoreVersionLocalizations', id: localizationId } } },
    },
  });
  return createdSet.data;
};

const uploadScreenshot = async (setId, filePath, fileName) => {
  const file = readFileSync(filePath);
  const reservation = await callApi('/v1/appScreenshots', 'POST', {
    data: {
      type: 'appScreenshots',
      attributes: { fileName, fileSize: file.length },
      relationships: { appScreenshotSet: { data: { type: 'appScreenshotSets', id: setId } } },
    },
  });
  await reservation.data.attributes.uploadOperations.reduce(async (previousUpload, operation) => {
    await previousUpload;
    const response = await fetch(operation.url, {
      method: operation.method,
      headers: Object.fromEntries(operation.requestHeaders.map(({ name, value }) => [name, value])),
      body: file.subarray(operation.offset, operation.offset + operation.length),
    });
    if (!response.ok) {
      throw new Error(`upload ${fileName} -> ${response.status}`);
    }
  }, Promise.resolve());
  await callApi(`/v1/appScreenshots/${reservation.data.id}`, 'PATCH', {
    data: {
      type: 'appScreenshots',
      id: reservation.data.id,
      attributes: { uploaded: true, sourceFileChecksum: createHash('md5').update(file).digest('hex') },
    },
  });
  return fileName;
};

const versions = await callApi(`/v1/apps/${APP_ID}/appStoreVersions?filter[platform]=IOS&limit=10`);
const version = versions.data.find((item) => EDITABLE_STATES.includes(item.attributes.appStoreState));
const localizations = await callApi(`/v1/appStoreVersions/${version.id}/appStoreVersionLocalizations?limit=200`);

const uploadDevice = async (language, device) => {
  const localization = localizations.data.find(
    (item) => item.attributes.locale === STORE_LOCALE_BY_LANGUAGE[language],
  );
  const set = await getScreenshotSet(localization.id, DISPLAY_TYPE_BY_DEVICE[device]);
  const deviceDirectory = join(screenshotsDirectory, device, language);
  const fileNames = readdirSync(deviceDirectory).filter((fileName) => fileName.endsWith('.png')).sort();
  const uploadedFiles = await fileNames.reduce(
    async (previousFiles, fileName) => [
      ...(await previousFiles),
      await uploadScreenshot(set.id, join(deviceDirectory, fileName), `${device}-${language}-${fileName}`),
    ],
    Promise.resolve([]),
  );
  return `${STORE_LOCALE_BY_LANGUAGE[language]} ${device}: ${uploadedFiles.length}`;
};

const uploads = Object.keys(STORE_LOCALE_BY_LANGUAGE).flatMap((language) =>
  Object.keys(DISPLAY_TYPE_BY_DEVICE).map((device) => [language, device]),
);
const uploadResults = await uploads.reduce(
  async (previousResults, [language, device]) => [...(await previousResults), await uploadDevice(language, device)],
  Promise.resolve([]),
);
console.log(uploadResults.join('\n'));
