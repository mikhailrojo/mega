import { callApi } from '../../sprint-race/store-metadata/asc.mjs';

const APP_ID = '6852686028';
const API_URL = 'https://api.appstoreconnect.apple.com';
const BASE_TERRITORY = 'EST';
const EXCLUDED_TERRITORIES = ['CHN'];
const PAGE_LIMIT = 200;
const PARALLEL_REQUESTS = 8;
const GROUP_REFERENCE_NAME = 'Oma Auto Pro';
const GROUP_LEVEL = 1;
const REVIEW_NOTE = 'Oma Auto Pro unlocks automatic trip detection and the monthly report. The paywall opens from Settings.';
const DESCRIPTION_BY_LOCALE = {
  'en-US': 'Automatic trip log and monthly report',
  ru: 'Журнал поездок и ежемесячный отчёт',
  fi: 'Ajopäiväkirja ja kuukausiraportti',
};
const GROUP_NAME_BY_LOCALE = { 'en-US': 'Oma Auto Pro', ru: 'Oma Auto Pro', fi: 'Oma Auto Pro' };
const TRIAL = { duration: 'ONE_WEEK', offerMode: 'FREE_TRIAL', numberOfPeriods: 1 };

const SUBSCRIPTIONS = [
  {
    productId: 'com.firmandsteady.omaauto.pro.monthly',
    referenceName: 'Pro monthly',
    period: 'ONE_MONTH',
    price: '3.99',
    nameByLocale: { 'en-US': 'Oma Auto Pro - monthly', ru: 'Oma Auto Pro - на месяц', fi: 'Oma Auto Pro - kuukausi' },
  },
  {
    productId: 'com.firmandsteady.omaauto.pro.yearly',
    referenceName: 'Pro yearly',
    period: 'ONE_YEAR',
    price: '29.0',
    nameByLocale: { 'en-US': 'Oma Auto Pro - yearly', ru: 'Oma Auto Pro - на год', fi: 'Oma Auto Pro - vuosi' },
  },
];

const LIFETIME = {
  productId: 'com.firmandsteady.omaauto.pro.lifetime',
  referenceName: 'Pro lifetime',
  price: '39.99',
  nameByLocale: { 'en-US': 'Oma Auto Pro - lifetime', ru: 'Oma Auto Pro - навсегда', fi: 'Oma Auto Pro - elinikäinen' },
};

const getAll = async (path) => {
  const page = await callApi(path);
  const next = page.links?.next;
  const rest = next ? await getAll(next.replace(API_URL, '')) : { data: [], included: [] };
  return { data: [...page.data, ...rest.data], included: [...(page.included ?? []), ...rest.included] };
};

const getOptional = (path) => callApi(path).catch(() => ({ data: null }));

const runInChunks = async (items, task) => {
  const chunks = items.reduce(
    (allChunks, item, index) =>
      index % PARALLEL_REQUESTS === 0 ? [...allChunks, [item]] : [...allChunks.slice(0, -1), [...allChunks.at(-1), item]],
    [],
  );
  return chunks.reduce(async (previousChunks, chunk) => {
    const done = await previousChunks;
    const chunkResults = await Promise.all(chunk.map(task));
    return [...done, ...chunkResults];
  }, Promise.resolve([]));
};

const toRelationship = (type, id) => ({ data: { type, id } });

const isSamePrice = (customerPrice, price) => Number(customerPrice) === Number(price);

const getTerritoryIds = async () => {
  const territories = await getAll(`/v1/territories?limit=${PAGE_LIMIT}`);
  return territories.data.map((territory) => territory.id).filter((id) => !EXCLUDED_TERRITORIES.includes(id));
};

const setLocalizations = async ({ listPath, type, parentRelationshipName, parentType, parentId, attributesByLocale }) => {
  const existing = await getAll(listPath);
  return Object.entries(attributesByLocale).reduce(async (previousReports, [locale, attributes]) => {
    const reports = await previousReports;
    const existingLocalization = existing.data.find((localization) => localization.attributes.locale === locale);
    if (existingLocalization) {
      await callApi(`/v1/${type}/${existingLocalization.id}`, 'PATCH', {
        data: { type, id: existingLocalization.id, attributes },
      });
      return [...reports, `${locale} updated`];
    }
    await callApi(`/v1/${type}`, 'POST', {
      data: {
        type,
        attributes: { ...attributes, locale },
        relationships: { [parentRelationshipName]: toRelationship(parentType, parentId) },
      },
    });
    return [...reports, `${locale} created`];
  }, Promise.resolve([]));
};

const getGroup = async () => {
  const groups = await getAll(`/v1/apps/${APP_ID}/subscriptionGroups?limit=${PAGE_LIMIT}`);
  const existingGroup = groups.data.find((group) => group.attributes.referenceName === GROUP_REFERENCE_NAME);
  if (existingGroup) {
    return existingGroup;
  }
  const createdGroup = await callApi('/v1/subscriptionGroups', 'POST', {
    data: {
      type: 'subscriptionGroups',
      attributes: { referenceName: GROUP_REFERENCE_NAME },
      relationships: { app: toRelationship('apps', APP_ID) },
    },
  });
  return createdGroup.data;
};

const getSubscription = async (groupId, subscription) => {
  const existing = await getAll(`/v1/subscriptionGroups/${groupId}/subscriptions?limit=${PAGE_LIMIT}`);
  const existingSubscription = existing.data.find((item) => item.attributes.productId === subscription.productId);
  if (existingSubscription) {
    return existingSubscription;
  }
  const createdSubscription = await callApi('/v1/subscriptions', 'POST', {
    data: {
      type: 'subscriptions',
      attributes: {
        name: subscription.referenceName,
        productId: subscription.productId,
        subscriptionPeriod: subscription.period,
        groupLevel: GROUP_LEVEL,
        familySharable: false,
        reviewNote: REVIEW_NOTE,
      },
      relationships: { group: toRelationship('subscriptionGroups', groupId) },
    },
  });
  return createdSubscription.data;
};

const setSubscriptionAvailability = async (subscriptionId, territoryIds) => {
  const existing = await getOptional(`/v1/subscriptions/${subscriptionId}/subscriptionAvailability`);
  if (existing.data) {
    return 'availability exists';
  }
  await callApi('/v1/subscriptionAvailabilities', 'POST', {
    data: {
      type: 'subscriptionAvailabilities',
      attributes: { availableInNewTerritories: true },
      relationships: {
        subscription: toRelationship('subscriptions', subscriptionId),
        availableTerritories: { data: territoryIds.map((id) => ({ type: 'territories', id })) },
      },
    },
  });
  return `availability set for ${territoryIds.length} territories`;
};

const getBaseSubscriptionPricePoint = async (subscriptionId, price) => {
  const pricePoints = await getAll(
    `/v1/subscriptions/${subscriptionId}/pricePoints?filter[territory]=${BASE_TERRITORY}&limit=${PAGE_LIMIT}`,
  );
  const basePricePoint = pricePoints.data.find((pricePoint) => isSamePrice(pricePoint.attributes.customerPrice, price));
  if (!basePricePoint) {
    throw new Error(`No ${BASE_TERRITORY} price point for ${price}`);
  }
  return basePricePoint;
};

const setSubscriptionPrices = async (subscriptionId, price, territoryIds) => {
  const basePricePoint = await getBaseSubscriptionPricePoint(subscriptionId, price);
  const equalizations = await getAll(
    `/v1/subscriptionPricePoints/${basePricePoint.id}/equalizations?include=territory&limit=${PAGE_LIMIT}`,
  );
  const pricePointByTerritory = equalizations.data.reduce(
    (pricePoints, pricePoint) => ({ ...pricePoints, [pricePoint.relationships.territory.data.id]: pricePoint.id }),
    { [BASE_TERRITORY]: basePricePoint.id },
  );
  const existingPrices = await getAll(`/v1/subscriptions/${subscriptionId}/prices?include=territory&limit=${PAGE_LIMIT}`);
  const pricedTerritories = existingPrices.data.map((existingPrice) => existingPrice.relationships.territory.data.id);
  const missingTerritories = territoryIds.filter(
    (territoryId) => !pricedTerritories.includes(territoryId) && pricePointByTerritory[territoryId],
  );
  await runInChunks(missingTerritories, (territoryId) =>
    callApi('/v1/subscriptionPrices', 'POST', {
      data: {
        type: 'subscriptionPrices',
        attributes: { preserveCurrentPrice: false },
        relationships: {
          subscription: toRelationship('subscriptions', subscriptionId),
          subscriptionPricePoint: toRelationship('subscriptionPricePoints', pricePointByTerritory[territoryId]),
          territory: toRelationship('territories', territoryId),
        },
      },
    }),
  );
  return `prices: ${pricedTerritories.length} existed, ${missingTerritories.length} created (base ${BASE_TERRITORY} ${price} EUR)`;
};

const setIntroductoryOffers = async (subscriptionId, territoryIds) => {
  const existingOffers = await getAll(
    `/v1/subscriptions/${subscriptionId}/introductoryOffers?include=territory&limit=${PAGE_LIMIT}`,
  );
  const offeredTerritories = existingOffers.data.map((offer) => offer.relationships.territory.data.id);
  const missingTerritories = territoryIds.filter((territoryId) => !offeredTerritories.includes(territoryId));
  await runInChunks(missingTerritories, (territoryId) =>
    callApi('/v1/subscriptionIntroductoryOffers', 'POST', {
      data: {
        type: 'subscriptionIntroductoryOffers',
        attributes: TRIAL,
        relationships: {
          subscription: toRelationship('subscriptions', subscriptionId),
          territory: toRelationship('territories', territoryId),
        },
      },
    }),
  );
  return `free trial: ${offeredTerritories.length} existed, ${missingTerritories.length} created`;
};

const setupSubscription = async (groupId, subscription, territoryIds) => {
  const createdSubscription = await getSubscription(groupId, subscription);
  const localizations = await setLocalizations({
    listPath: `/v1/subscriptions/${createdSubscription.id}/subscriptionLocalizations?limit=${PAGE_LIMIT}`,
    type: 'subscriptionLocalizations',
    parentRelationshipName: 'subscription',
    parentType: 'subscriptions',
    parentId: createdSubscription.id,
    attributesByLocale: Object.fromEntries(
      Object.entries(subscription.nameByLocale).map(([locale, name]) => [
        locale,
        { name, description: DESCRIPTION_BY_LOCALE[locale] },
      ]),
    ),
  });
  const availability = await setSubscriptionAvailability(createdSubscription.id, territoryIds);
  const prices = await setSubscriptionPrices(createdSubscription.id, subscription.price, territoryIds);
  const trial = await setIntroductoryOffers(createdSubscription.id, territoryIds);
  return [`${subscription.productId} (${createdSubscription.id})`, localizations.join(', '), availability, prices, trial];
};

const getLifetimeProduct = async () => {
  const existing = await getAll(`/v1/apps/${APP_ID}/inAppPurchasesV2?limit=${PAGE_LIMIT}`);
  const existingProduct = existing.data.find((product) => product.attributes.productId === LIFETIME.productId);
  if (existingProduct) {
    return existingProduct;
  }
  const createdProduct = await callApi('/v2/inAppPurchases', 'POST', {
    data: {
      type: 'inAppPurchases',
      attributes: {
        name: LIFETIME.referenceName,
        productId: LIFETIME.productId,
        inAppPurchaseType: 'NON_CONSUMABLE',
        familySharable: false,
        reviewNote: REVIEW_NOTE,
      },
      relationships: { app: toRelationship('apps', APP_ID) },
    },
  });
  return createdProduct.data;
};

const setLifetimeAvailability = async (productId, territoryIds) => {
  const existing = await getOptional(`/v2/inAppPurchases/${productId}/inAppPurchaseAvailability`);
  if (existing.data) {
    return 'availability exists';
  }
  await callApi('/v1/inAppPurchaseAvailabilities', 'POST', {
    data: {
      type: 'inAppPurchaseAvailabilities',
      attributes: { availableInNewTerritories: true },
      relationships: {
        inAppPurchase: toRelationship('inAppPurchases', productId),
        availableTerritories: { data: territoryIds.map((id) => ({ type: 'territories', id })) },
      },
    },
  });
  return `availability set for ${territoryIds.length} territories`;
};

const setLifetimePrice = async (productId) => {
  const existingPrices = await getAll(`/v1/inAppPurchasePriceSchedules/${productId}/manualPrices?limit=${PAGE_LIMIT}`);
  if (existingPrices.data.length > 0) {
    return 'price schedule exists';
  }
  const pricePoints = await getAll(
    `/v2/inAppPurchases/${productId}/pricePoints?filter[territory]=${BASE_TERRITORY}&limit=${PAGE_LIMIT}`,
  );
  const basePricePoint = pricePoints.data.find((pricePoint) =>
    isSamePrice(pricePoint.attributes.customerPrice, LIFETIME.price),
  );
  if (!basePricePoint) {
    throw new Error(`No ${BASE_TERRITORY} price point for ${LIFETIME.price}`);
  }
  const newPriceId = '${base-price}';
  await callApi('/v1/inAppPurchasePriceSchedules', 'POST', {
    data: {
      type: 'inAppPurchasePriceSchedules',
      relationships: {
        inAppPurchase: toRelationship('inAppPurchases', productId),
        baseTerritory: toRelationship('territories', BASE_TERRITORY),
        manualPrices: { data: [{ type: 'inAppPurchasePrices', id: newPriceId }] },
      },
    },
    included: [
      {
        type: 'inAppPurchasePrices',
        id: newPriceId,
        attributes: { startDate: null },
        relationships: {
          inAppPurchasePricePoint: toRelationship('inAppPurchasePricePoints', basePricePoint.id),
        },
      },
    ],
  });
  return `price schedule created (base ${BASE_TERRITORY} ${LIFETIME.price} EUR, other territories derived)`;
};

const setupLifetime = async (territoryIds) => {
  const product = await getLifetimeProduct();
  const localizations = await setLocalizations({
    listPath: `/v2/inAppPurchases/${product.id}/inAppPurchaseLocalizations?limit=${PAGE_LIMIT}`,
    type: 'inAppPurchaseLocalizations',
    parentRelationshipName: 'inAppPurchaseV2',
    parentType: 'inAppPurchases',
    parentId: product.id,
    attributesByLocale: Object.fromEntries(
      Object.entries(LIFETIME.nameByLocale).map(([locale, name]) => [
        locale,
        { name, description: DESCRIPTION_BY_LOCALE[locale] },
      ]),
    ),
  });
  const availability = await setLifetimeAvailability(product.id, territoryIds);
  const price = await setLifetimePrice(product.id);
  return [`${LIFETIME.productId} (${product.id})`, localizations.join(', '), availability, price];
};

const printProducts = async (groupId) => {
  const subscriptions = await getAll(`/v1/subscriptionGroups/${groupId}/subscriptions?limit=${PAGE_LIMIT}`);
  const subscriptionLines = await Promise.all(
    subscriptions.data.map(async (subscription) => {
      const prices = await getAll(
        `/v1/subscriptions/${subscription.id}/prices?include=subscriptionPricePoint,territory&filter[territory]=${BASE_TERRITORY},USA,FIN&limit=${PAGE_LIMIT}`,
      );
      const priceByTerritory = prices.data.map((price) => {
        const pricePoint = prices.included.find(
          (item) => item.type === 'subscriptionPricePoints' && item.id === price.relationships.subscriptionPricePoint.data.id,
        );
        return `${price.relationships.territory.data.id} ${pricePoint?.attributes.customerPrice}`;
      });
      const offers = await getAll(`/v1/subscriptions/${subscription.id}/introductoryOffers?limit=${PAGE_LIMIT}`);
      const allPrices = await getAll(`/v1/subscriptions/${subscription.id}/prices?limit=${PAGE_LIMIT}`);
      return `${subscription.attributes.productId} ${subscription.attributes.subscriptionPeriod} state=${subscription.attributes.state} prices=${allPrices.data.length} [${priceByTerritory.join(', ')}] trials=${offers.data.length} (${offers.data.at(0)?.attributes.offerMode} ${offers.data.at(0)?.attributes.duration})`;
    }),
  );
  const products = await getAll(`/v1/apps/${APP_ID}/inAppPurchasesV2?limit=${PAGE_LIMIT}`);
  const productLines = await Promise.all(
    products.data.map(async (product) => {
      const schedule = await getAll(
        `/v1/inAppPurchasePriceSchedules/${product.id}/manualPrices?include=inAppPurchasePricePoint,territory&limit=${PAGE_LIMIT}`,
      );
      const manualPrices = schedule.data.map((price) => {
        const pricePoint = schedule.included.find(
          (item) => item.type === 'inAppPurchasePricePoints' && item.id === price.relationships.inAppPurchasePricePoint.data.id,
        );
        return `${price.relationships.territory.data.id} ${pricePoint?.attributes.customerPrice}`;
      });
      return `${product.attributes.productId} ${product.attributes.inAppPurchaseType} state=${product.attributes.state} manualPrices=[${manualPrices.join(', ')}]`;
    }),
  );
  console.log(['', 'Products now in App Store Connect:', ...subscriptionLines, ...productLines].join('\n'));
};

const territoryIds = await getTerritoryIds();
const group = await getGroup();
const groupLocalizations = await setLocalizations({
  listPath: `/v1/subscriptionGroups/${group.id}/subscriptionGroupLocalizations?limit=${PAGE_LIMIT}`,
  type: 'subscriptionGroupLocalizations',
  parentRelationshipName: 'subscriptionGroup',
  parentType: 'subscriptionGroups',
  parentId: group.id,
  attributesByLocale: Object.fromEntries(Object.entries(GROUP_NAME_BY_LOCALE).map(([locale, name]) => [locale, { name }])),
});
console.log(`group ${GROUP_REFERENCE_NAME} (${group.id}): ${groupLocalizations.join(', ')}`);
const subscriptionReports = await SUBSCRIPTIONS.reduce(async (previousReports, subscription) => {
  const reports = await previousReports;
  return [...reports, await setupSubscription(group.id, subscription, territoryIds)];
}, Promise.resolve([]));
console.log(subscriptionReports.map((lines) => lines.join('\n  ')).join('\n'));
const lifetimeReport = await setupLifetime(territoryIds);
console.log(lifetimeReport.join('\n  '));
await printProducts(group.id);
