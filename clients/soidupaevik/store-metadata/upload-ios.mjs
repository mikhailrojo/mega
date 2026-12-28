import { createPrivateKey, createSign } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const KEY_ID = 'XSJ965C4L5';
const ISSUER_ID = '05442d0e-0a2f-4ab2-bb94-66ce6dcbc9aa';
const APP_ID = '6852686028';
const TOKEN_LIFETIME_SECONDS = 1200;
const API_URL = 'https://api.appstoreconnect.apple.com';
const SITE_URL = 'https://omaauto.netlify.app';
const SITE_LOCALE_BY_STORE_LOCALE = {};
const EDITABLE_STATES = ['PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED'];
const PLATFORM = 'IOS';
const RELEASED_STATE = 'READY_FOR_SALE';

const privateKey = createPrivateKey(readFileSync(`${homedir()}/.appstoreconnect/private_keys/AuthKey_${KEY_ID}.p8`));
const metadataDirectory = join(import.meta.dirname, 'ios');
const reviewNotesPath = join(import.meta.dirname, 'review-notes.txt');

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

const getSitePath = (locale, path) => {
  const siteLocale = SITE_LOCALE_BY_STORE_LOCALE[locale];
  return `${SITE_URL}${siteLocale ? `/${siteLocale}` : ''}${path}`;
};

const getEditable = (items) =>
  items.find((item) => EDITABLE_STATES.includes(item.attributes.appStoreState ?? item.attributes.state));

const setLocalization = async ({ listPath, type, parentType, parentRelationship, parentId, locale, attributes }) => {
  const existing = await callApi(`${listPath}?limit=200`);
  const existingLocalization = existing.data.find((localization) => localization.attributes.locale === locale);
  if (existingLocalization) {
    await callApi(`/v1/${type}/${existingLocalization.id}`, 'PATCH', {
      data: { type, id: existingLocalization.id, attributes },
    });
    return 'updated';
  }
  await callApi(`/v1/${type}`, 'POST', {
    data: {
      type,
      attributes: { ...attributes, locale },
      relationships: { [parentRelationship]: { data: { type: parentType, id: parentId } } },
    },
  });
  return 'created';
};

const metadataByLocale = readdirSync(metadataDirectory)
  .filter((fileName) => fileName.endsWith('.json'))
  .map((fileName) => ({
    locale: fileName.replace(/\.json$/, ''),
    metadata: JSON.parse(readFileSync(join(metadataDirectory, fileName), 'utf8')),
  }));

const versions = await callApi(`/v1/apps/${APP_ID}/appStoreVersions?filter[platform]=${PLATFORM}&limit=10`);
const version = getEditable(versions.data);
const appInfos = await callApi(`/v1/apps/${APP_ID}/appInfos`);
const appInfo = getEditable(appInfos.data);
if (!version || !appInfo) {
  throw new Error('No editable version or appInfo found');
}
const hasReleasedVersion = versions.data.some((item) => item.attributes.appStoreState === RELEASED_STATE);

const uploadLocale = async ({ locale, metadata }) => {
  const appInfoResult = await setLocalization({
    listPath: `/v1/appInfos/${appInfo.id}/appInfoLocalizations`,
    type: 'appInfoLocalizations',
    parentType: 'appInfos',
    parentRelationship: 'appInfo',
    parentId: appInfo.id,
    locale,
    attributes: { name: metadata.name, subtitle: metadata.subtitle, privacyPolicyUrl: getSitePath(locale, '/privacy') },
  }).catch((error) => `FAILED ${error.message}`);
  const versionResult = await setLocalization({
    listPath: `/v1/appStoreVersions/${version.id}/appStoreVersionLocalizations`,
    type: 'appStoreVersionLocalizations',
    parentType: 'appStoreVersions',
    parentRelationship: 'appStoreVersion',
    parentId: version.id,
    locale,
    attributes: {
      description: metadata.description,
      keywords: metadata.keywords,
      promotionalText: metadata.promotionalText,
      ...(hasReleasedVersion ? { whatsNew: metadata.whatsNew } : {}),
      supportUrl: getSitePath(locale, '/support'),
      marketingUrl: getSitePath(locale, ''),
    },
  }).catch((error) => `FAILED ${error.message}`);
  return `${locale}: appInfo ${appInfoResult} | version ${versionResult}`;
};

const uploadResults = await metadataByLocale.reduce(
  async (previousResults, localeMetadata) => [...(await previousResults), await uploadLocale(localeMetadata)],
  Promise.resolve([]),
);
console.log(uploadResults.join('\n'));

const reviewDetail = await callApi(`/v1/appStoreVersions/${version.id}/appStoreReviewDetail`);
await callApi(`/v1/appStoreReviewDetails/${reviewDetail.data.id}`, 'PATCH', {
  data: { type: 'appStoreReviewDetails', id: reviewDetail.data.id, attributes: { notes: readFileSync(reviewNotesPath, 'utf8').trim() } },
});
console.log('review notes updated');
