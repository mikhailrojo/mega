import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { callApi } from './asc.mjs';

const APP_ID = '6852401177';
const VERSION_STRING = '1.0.0';
const COPYRIGHT = '2026 Firm and steady OU';
const SITE_URL = 'https://sprint-race.netlify.app';
const PRIMARY_CATEGORY = 'HEALTH_AND_FITNESS';
const SECONDARY_CATEGORY = 'SPORTS';
const EXCLUDED_TERRITORIES = ['CHN'];
const BASE_TERRITORY = 'USA';
const EDITABLE_STATES = ['PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED'];
const AGE_RATING = {
  alcoholTobaccoOrDrugUseOrReferences: 'NONE',
  contests: 'NONE',
  gamblingSimulated: 'NONE',
  gunsOrOtherWeapons: 'NONE',
  horrorOrFearThemes: 'NONE',
  matureOrSuggestiveThemes: 'NONE',
  medicalOrTreatmentInformation: 'NONE',
  profanityOrCrudeHumor: 'NONE',
  sexualContentGraphicAndNudity: 'NONE',
  sexualContentOrNudity: 'NONE',
  violenceCartoonOrFantasy: 'NONE',
  violenceRealistic: 'NONE',
  violenceRealisticProlongedGraphicOrSadistic: 'NONE',
  advertising: false,
  gambling: false,
  healthOrWellnessTopics: false,
  lootBox: false,
  parentalControls: false,
  ageAssurance: false,
  sharedLocation: false,
  unrestrictedWebAccess: false,
  messagingAndChat: false,
  socialMedia: false,
  userGeneratedContent: true,
};

const metadataDirectory = join(import.meta.dirname, 'ios');
const getEditable = (items) => items.find((item) => EDITABLE_STATES.includes(item.attributes.appStoreState ?? item.attributes.state));
const report = async (label, action) => {
  const outcome = await action().then(() => 'ok', (error) => `FAILED ${error.message.slice(0, 300)}`);
  console.log(`${label}: ${outcome}`);
};

const setLocalization = async ({ listPath, type, parentType, parentRelationship, parentId, locale, attributes }) => {
  const existing = await callApi(`${listPath}?limit=200`);
  const existingLocalization = existing.data.find((localization) => localization.attributes.locale === locale);
  if (existingLocalization) {
    await callApi(`/v1/${type}/${existingLocalization.id}`, 'PATCH', { data: { type, id: existingLocalization.id, attributes } });
    return;
  }
  await callApi(`/v1/${type}`, 'POST', {
    data: { type, attributes: { ...attributes, locale }, relationships: { [parentRelationship]: { data: { type: parentType, id: parentId } } } },
  });
};

const versions = await callApi(`/v1/apps/${APP_ID}/appStoreVersions?filter[platform]=IOS&limit=10`);
const version = getEditable(versions.data);
const appInfos = await callApi(`/v1/apps/${APP_ID}/appInfos`);
const appInfo = getEditable(appInfos.data);
if (!version || !appInfo) {
  throw new Error('No editable version or appInfo found');
}

await report('version string and copyright', () =>
  callApi(`/v1/appStoreVersions/${version.id}`, 'PATCH', { data: { type: 'appStoreVersions', id: version.id, attributes: { versionString: VERSION_STRING, copyright: COPYRIGHT } } }),
);

await report('categories', () =>
  callApi(`/v1/appInfos/${appInfo.id}`, 'PATCH', {
    data: {
      type: 'appInfos',
      id: appInfo.id,
      relationships: {
        primaryCategory: { data: { type: 'appCategories', id: PRIMARY_CATEGORY } },
        secondaryCategory: { data: { type: 'appCategories', id: SECONDARY_CATEGORY } },
      },
    },
  }),
);

await report('age rating', () =>
  callApi(`/v1/ageRatingDeclarations/${appInfo.id}`, 'PATCH', { data: { type: 'ageRatingDeclarations', id: appInfo.id, attributes: AGE_RATING } }),
);

const localeFiles = readdirSync(metadataDirectory).filter((fileName) => fileName.endsWith('.json'));
await localeFiles.reduce(async (previous, fileName) => {
  await previous;
  const locale = fileName.replace(/\.json$/, '');
  const metadata = JSON.parse(readFileSync(join(metadataDirectory, fileName), 'utf8'));
  await report(`${locale} app info`, () =>
    setLocalization({
      listPath: `/v1/appInfos/${appInfo.id}/appInfoLocalizations`,
      type: 'appInfoLocalizations',
      parentType: 'appInfos',
      parentRelationship: 'appInfo',
      parentId: appInfo.id,
      locale,
      attributes: { name: metadata.name, subtitle: metadata.subtitle, privacyPolicyUrl: `${SITE_URL}/privacy` },
    }),
  );
  await report(`${locale} version texts`, () =>
    setLocalization({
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
        supportUrl: `${SITE_URL}/support`,
        marketingUrl: SITE_URL,
      },
    }),
  );
}, Promise.resolve());

await report('review notes', async () => {
  const notes = readFileSync(join(metadataDirectory, 'review-notes.txt'), 'utf8').trim();
  const existing = await callApi(`/v1/appStoreVersions/${version.id}/appStoreReviewDetail`).catch(() => ({ data: null }));
  if (existing.data) {
    await callApi(`/v1/appStoreReviewDetails/${existing.data.id}`, 'PATCH', { data: { type: 'appStoreReviewDetails', id: existing.data.id, attributes: { notes, demoAccountRequired: false } } });
    return;
  }
  await callApi('/v1/appStoreReviewDetails', 'POST', {
    data: { type: 'appStoreReviewDetails', attributes: { notes, demoAccountRequired: false }, relationships: { appStoreVersion: { data: { type: 'appStoreVersions', id: version.id } } } },
  });
});

await report('price free', async () => {
  const pricePoints = await callApi(`/v1/apps/${APP_ID}/appPricePoints?filter[territory]=${BASE_TERRITORY}&limit=200`);
  const freePoint = pricePoints.data.find((pricePoint) => Number(pricePoint.attributes.customerPrice) === 0);
  await callApi('/v1/appPriceSchedules', 'POST', {
    data: {
      type: 'appPriceSchedules',
      relationships: {
        app: { data: { type: 'apps', id: APP_ID } },
        baseTerritory: { data: { type: 'territories', id: BASE_TERRITORY } },
        manualPrices: { data: [{ type: 'appPrices', id: '${free}' }] },
      },
    },
    included: [{ type: 'appPrices', id: '${free}', attributes: { startDate: null }, relationships: { appPricePoint: { data: { type: 'appPricePoints', id: freePoint.id } } } }],
  });
});

await report('availability', async () => {
  const territories = await callApi('/v1/territories?limit=200');
  const territoryIds = territories.data.map((territory) => territory.id);
  await callApi('/v2/appAvailabilities', 'POST', {
    data: {
      type: 'appAvailabilities',
      attributes: { availableInNewTerritories: true },
      relationships: {
        app: { data: { type: 'apps', id: APP_ID } },
        territoryAvailabilities: { data: territoryIds.map((territoryId) => ({ type: 'territoryAvailabilities', id: `\${${territoryId}}` })) },
      },
    },
    included: territoryIds.map((territoryId) => ({
      type: 'territoryAvailabilities',
      id: `\${${territoryId}}`,
      attributes: { available: !EXCLUDED_TERRITORIES.includes(territoryId) },
      relationships: { territory: { data: { type: 'territories', id: territoryId } } },
    })),
  });
});
