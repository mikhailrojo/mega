import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { callApi } from './asc.mjs';

const APP_ID = '6852686028';
const STORE_LOCALES = ['en-US', 'ru', 'fi', 'sv'];
const DISPLAY_TYPE = 'APP_IPHONE_67';
const EDITABLE_STATES = ['PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED'];
const screenshotsDirectory = join(import.meta.dirname, 'screenshots', 'ios');

const getScreenshotSet = async (localizationId) => {
  const sets = await callApi(`/v1/appStoreVersionLocalizations/${localizationId}/appScreenshotSets?limit=50`);
  const existingSet = sets.data.find((set) => set.attributes.screenshotDisplayType === DISPLAY_TYPE);
  if (existingSet) {
    const screenshots = await callApi(`/v1/appScreenshotSets/${existingSet.id}/appScreenshots?limit=50`);
    await Promise.all(screenshots.data.map((screenshot) => callApi(`/v1/appScreenshots/${screenshot.id}`, 'DELETE')));
    return existingSet;
  }
  const createdSet = await callApi('/v1/appScreenshotSets', 'POST', {
    data: {
      type: 'appScreenshotSets',
      attributes: { screenshotDisplayType: DISPLAY_TYPE },
      relationships: { appStoreVersionLocalization: { data: { type: 'appStoreVersionLocalizations', id: localizationId } } },
    },
  });
  return createdSet.data;
};

const uploadScreenshot = async (setId, filePath, fileName) => {
  const file = readFileSync(filePath);
  const reservation = await callApi('/v1/appScreenshots', 'POST', {
    data: { type: 'appScreenshots', attributes: { fileName, fileSize: file.length }, relationships: { appScreenshotSet: { data: { type: 'appScreenshotSets', id: setId } } } },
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
    data: { type: 'appScreenshots', id: reservation.data.id, attributes: { uploaded: true, sourceFileChecksum: createHash('md5').update(file).digest('hex') } },
  });
  return fileName;
};

const versions = await callApi(`/v1/apps/${APP_ID}/appStoreVersions?filter[platform]=IOS&limit=10`);
const version = versions.data.find((item) => EDITABLE_STATES.includes(item.attributes.appStoreState));
const localizations = await callApi(`/v1/appStoreVersions/${version.id}/appStoreVersionLocalizations?limit=200`);

const uploadLocale = async (locale) => {
  const localization = localizations.data.find((item) => item.attributes.locale === locale);
  const set = await getScreenshotSet(localization.id);
  const localeDirectory = join(screenshotsDirectory, locale);
  const fileNames = readdirSync(localeDirectory).filter((fileName) => fileName.endsWith('.png')).sort();
  const uploadedFiles = await fileNames.reduce(
    async (previousFiles, fileName) => [...(await previousFiles), await uploadScreenshot(set.id, join(localeDirectory, fileName), `iphone-${locale}-${fileName}`)],
    Promise.resolve([]),
  );
  return `${locale}: ${uploadedFiles.length}`;
};

const uploadResults = await STORE_LOCALES.reduce(async (previousResults, locale) => [...(await previousResults), await uploadLocale(locale)], Promise.resolve([]));
console.log(uploadResults.join('\n'));
