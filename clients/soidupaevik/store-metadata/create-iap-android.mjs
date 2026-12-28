import { createSign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';

const PACKAGE_NAME = 'com.firmandsteady.omaauto';
const API_URL = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE_NAME}`;
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPE = 'https://www.googleapis.com/auth/androidpublisher';
const TOKEN_LIFETIME_SECONDS = 3600;
let regionsQuery = 'regionsVersion.version=2022/02';
const NOT_FOUND_STATUS = 404;
const NANOS_PER_UNIT = 1_000_000_000;
const MICROS_PER_NANO = 1000;
const BASE_CURRENCY = 'EUR';
const DRAFT_STATE = 'DRAFT';
const DEFAULT_LANGUAGE = 'en-US';
const SUBSCRIPTION_ID = 'com.firmandsteady.omaauto.pro';
const LIFETIME_ID = 'com.firmandsteady.omaauto.pro.lifetime';
const TRIAL_OFFER_ID = 'free-trial-7d';
const TRIAL_DURATION = 'P7D';
const PRO_TITLE = 'Oma Auto Pro';
const DESCRIPTION_BY_LANGUAGE = {
  'en-US': 'Automatic trip log and monthly report',
  'ru-RU': 'Журнал поездок и ежемесячный отчёт',
  et: 'Automaatne sõidupäevik ja kuuaruanne',
  'fi-FI': 'Ajopäiväkirja ja kuukausiraportti',
};
const LIFETIME_TITLE_BY_LANGUAGE = {
  'en-US': 'Oma Auto Pro - lifetime',
  'ru-RU': 'Oma Auto Pro - навсегда',
  et: 'Oma Auto Pro - eluaegne',
  'fi-FI': 'Oma Auto Pro - elinikäinen',
};
const BASE_PLANS = [
  { basePlanId: 'monthly', billingPeriodDuration: 'P1M', price: '3.99' },
  { basePlanId: 'yearly', billingPeriodDuration: 'P1Y', price: '29.00' },
];
const LIFETIME_PRICE = '39.99';

const credentials = JSON.parse(readFileSync(`${homedir()}/.config/google-play/facebubble-play.json`, 'utf8'));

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

class PlayError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

const callPlay = async (path, method = 'GET', body = undefined) => {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) {
    throw new PlayError(`${method} ${path} -> ${response.status} ${text}`, response.status);
  }
  return text ? JSON.parse(text) : {};
};

const getOptional = (path) =>
  callPlay(path).catch((error) => {
    if (error.status === NOT_FOUND_STATUS) {
      return undefined;
    }
    throw error;
  });

const toMoney = (price) => {
  const [units, fraction = ''] = price.split('.');
  return { currencyCode: BASE_CURRENCY, units, nanos: Number(fraction.padEnd(9, '0')) };
};

const toMicros = (money) => String(Number(money.units) * NANOS_PER_UNIT / MICROS_PER_NANO + money.nanos / MICROS_PER_NANO);

const getConvertedPrices = async (price) => {
  const converted = await callPlay('/pricing:convertRegionPrices', 'POST', { price: toMoney(price) });
  if (converted.regionVersion?.version) {
    regionsQuery = `regionsVersion.version=${converted.regionVersion.version}`;
  }
  const target = toMoney(price);
  const regionPrices = Object.values(converted.convertedRegionPrices);
  const getAdjusted = (money) => (money.currencyCode === BASE_CURRENCY ? target : money);
  return {
    regionPrices: regionPrices.map((regionPrice) => ({ ...regionPrice, price: getAdjusted(regionPrice.price) })),
    otherRegionsPrice: {
      eurPrice: target,
      usdPrice: getAdjusted(converted.convertedOtherRegionsPrice.usdPrice),
    },
  };
};

const getBasePlan = async ({ basePlanId, billingPeriodDuration, price }) => {
  const { regionPrices, otherRegionsPrice } = await getConvertedPrices(price);
  return {
    basePlanId,
    autoRenewingBasePlanType: { billingPeriodDuration, legacyCompatible: basePlanId === BASE_PLANS.at(0).basePlanId },
    regionalConfigs: regionPrices.map((regionPrice) => ({
      regionCode: regionPrice.regionCode,
      newSubscriberAvailability: true,
      price: regionPrice.price,
    })),
    otherRegionsConfig: {
      usdPrice: otherRegionsPrice.usdPrice,
      eurPrice: otherRegionsPrice.eurPrice,
      newSubscriberAvailability: true,
    },
  };
};

const getRepricedBasePlan = async (basePlan) => {
  const plan = BASE_PLANS.find((candidate) => candidate.basePlanId === basePlan.basePlanId);
  if (plan === undefined) {
    return basePlan;
  }
  const { regionPrices, otherRegionsPrice } = await getConvertedPrices(plan.price);
  const priceByRegion = Object.fromEntries(regionPrices.map((regionPrice) => [regionPrice.regionCode, regionPrice.price]));
  return {
    ...basePlan,
    regionalConfigs: basePlan.regionalConfigs.map((config) => ({ ...config, price: priceByRegion[config.regionCode] ?? config.price })),
    otherRegionsConfig: { ...basePlan.otherRegionsConfig, eurPrice: otherRegionsPrice.eurPrice, usdPrice: otherRegionsPrice.usdPrice },
  };
};

const subscriptionListings = Object.entries(DESCRIPTION_BY_LANGUAGE).map(([languageCode, description]) => ({
  languageCode,
  title: PRO_TITLE,
  description,
}));

const setSubscription = async () => {
  const existingSubscription = await getOptional(`/subscriptions/${SUBSCRIPTION_ID}`);
  const existingBasePlanIds = (existingSubscription?.basePlans ?? []).map((basePlan) => basePlan.basePlanId);
  const missingBasePlans = BASE_PLANS.filter((basePlan) => !existingBasePlanIds.includes(basePlan.basePlanId));
  const newBasePlans = await Promise.all(missingBasePlans.map(getBasePlan));
  if (!existingSubscription) {
    await callPlay(`/subscriptions?productId=${SUBSCRIPTION_ID}&${regionsQuery}`, 'POST', {
      packageName: PACKAGE_NAME,
      productId: SUBSCRIPTION_ID,
      listings: subscriptionListings,
      basePlans: newBasePlans,
    });
    return `subscription ${SUBSCRIPTION_ID} created with base plans ${missingBasePlans.map((basePlan) => basePlan.basePlanId).join(', ')}`;
  }
  await callPlay(`/subscriptions/${SUBSCRIPTION_ID}?updateMask=listings,basePlans&${regionsQuery}`, 'PATCH', {
    ...existingSubscription,
    listings: subscriptionListings,
    basePlans: [...(await Promise.all(existingSubscription.basePlans.map(getRepricedBasePlan))), ...newBasePlans],
  });
  return `subscription ${SUBSCRIPTION_ID} updated, added base plans: ${missingBasePlans.map((basePlan) => basePlan.basePlanId).join(', ') || 'none'}`;
};

const activateBasePlans = async () => {
  const subscription = await callPlay(`/subscriptions/${SUBSCRIPTION_ID}`);
  const draftBasePlans = subscription.basePlans.filter((basePlan) => basePlan.state === DRAFT_STATE);
  await Promise.all(
    draftBasePlans.map((basePlan) =>
      callPlay(`/subscriptions/${SUBSCRIPTION_ID}/basePlans/${basePlan.basePlanId}:activate`, 'POST', {}),
    ),
  );
  return `activated base plans: ${draftBasePlans.map((basePlan) => basePlan.basePlanId).join(', ') || 'none'}`;
};

const setTrialOffer = async ({ basePlanId }) => {
  const offerPath = `/subscriptions/${SUBSCRIPTION_ID}/basePlans/${basePlanId}/offers`;
  const existingOffer = await getOptional(`${offerPath}/${TRIAL_OFFER_ID}`);
  const subscription = await callPlay(`/subscriptions/${SUBSCRIPTION_ID}`);
  const basePlan = subscription.basePlans.find((plan) => plan.basePlanId === basePlanId);
  const regionCodes = basePlan.regionalConfigs.map((regionalConfig) => regionalConfig.regionCode);
  if (!existingOffer) {
    await callPlay(`${offerPath}?offerId=${TRIAL_OFFER_ID}&${regionsQuery}`, 'POST', {
      packageName: PACKAGE_NAME,
      productId: SUBSCRIPTION_ID,
      basePlanId,
      offerId: TRIAL_OFFER_ID,
      phases: [
        {
          recurrenceCount: 1,
          duration: TRIAL_DURATION,
          regionalConfigs: regionCodes.map((regionCode) => ({ regionCode, free: {} })),
          otherRegionsConfig: { free: {} },
        },
      ],
      targeting: { acquisitionRule: { scope: { thisSubscription: {} } } },
      regionalConfigs: regionCodes.map((regionCode) => ({ regionCode, newSubscriberAvailability: true })),
      otherRegionsConfig: { otherRegionsNewSubscriberAvailability: true },
    });
  }
  const offer = await callPlay(`${offerPath}/${TRIAL_OFFER_ID}`);
  if (offer.state === DRAFT_STATE) {
    await callPlay(`${offerPath}/${TRIAL_OFFER_ID}:activate`, 'POST', {});
  }
  return `${basePlanId}/${TRIAL_OFFER_ID}: ${existingOffer ? 'existed' : 'created'}, ${offer.state === DRAFT_STATE ? 'activated' : offer.state}`;
};

const LIFETIME_OPTION_ID = 'lifetime';

const getLifetimeProduct = async () => {
  const found = await callPlay(`/oneTimeProducts:batchGet?productIds=${LIFETIME_ID}`);
  return (found.oneTimeProducts ?? []).find((product) => product.productId === LIFETIME_ID) ?? null;
};

const setLifetime = async () => {
  const existingProduct = await getLifetimeProduct();
  const { regionPrices } = await getConvertedPrices(LIFETIME_PRICE);
  {
    await callPlay(`/onetimeproducts/${LIFETIME_ID}?allowMissing=true&updateMask=listings,purchaseOptions&${regionsQuery}`, 'PATCH', {
      packageName: PACKAGE_NAME,
      productId: LIFETIME_ID,
      listings: Object.entries(LIFETIME_TITLE_BY_LANGUAGE).map(([languageCode, title]) => ({ languageCode, title, description: DESCRIPTION_BY_LANGUAGE[languageCode] })),
      purchaseOptions: [
        {
          purchaseOptionId: LIFETIME_OPTION_ID,
          buyOption: { legacyCompatible: true },
          regionalPricingAndAvailabilityConfigs: regionPrices.map((regionPrice) => ({
            regionCode: regionPrice.regionCode,
            price: regionPrice.price,
            availability: 'AVAILABLE',
          })),
        },
      ],
    });
  }
  const product = await getLifetimeProduct();
  const option = (product?.purchaseOptions ?? []).find((purchaseOption) => purchaseOption.purchaseOptionId === LIFETIME_OPTION_ID);
  if (option?.state !== 'ACTIVE') {
    await callPlay(`/oneTimeProducts/${LIFETIME_ID}/purchaseOptions:batchUpdateStates`, 'POST', {
      requests: [{ activatePurchaseOptionRequest: { packageName: PACKAGE_NAME, productId: LIFETIME_ID, purchaseOptionId: LIFETIME_OPTION_ID } }],
    });
  }
  return `${LIFETIME_ID}: ${existingProduct ? 'existed' : 'created'}, option ${option?.state === 'ACTIVE' ? 'active' : 'activated'}`;
};

const printProducts = async () => {
  const subscriptions = await callPlay('/subscriptions');
  const subscriptionLines = (subscriptions.subscriptions ?? []).flatMap((subscription) =>
    subscription.basePlans.map((basePlan) => {
      const estoniaConfig = basePlan.regionalConfigs.find((regionalConfig) => regionalConfig.regionCode === 'EE');
      return `${subscription.productId}/${basePlan.basePlanId} ${basePlan.autoRenewingBasePlanType?.billingPeriodDuration} ${basePlan.state} EE=${estoniaConfig?.price.units}.${String(estoniaConfig?.price.nanos ?? 0).padStart(9, '0').slice(0, 2)} regions=${basePlan.regionalConfigs.length}`;
    }),
  );
  const offerLines = await Promise.all(
    BASE_PLANS.map(async ({ basePlanId }) => {
      const offers = await callPlay(`/subscriptions/${SUBSCRIPTION_ID}/basePlans/${basePlanId}/offers`);
      return (offers.subscriptionOffers ?? [])
        .map((offer) => `${basePlanId}/${offer.offerId} ${offer.state} ${offer.phases.map((phase) => phase.duration).join('+')}`)
        .join(', ');
    }),
  );
  const products = await callPlay('/oneTimeProducts');
  const productLines = (products.oneTimeProducts ?? []).map((product) => {
    const estonia = product.purchaseOptions.at(0)?.regionalPricingAndAvailabilityConfigs.find((config) => config.regionCode === 'EE');
    return `${product.productId} ${product.purchaseOptions.map((option) => option.state).join(',')} EE=${estonia?.price.units}.${String(estonia?.price.nanos ?? 0).padStart(9, '0').slice(0, 2)}`;
  });
  console.log(['', 'Products now in Google Play:', ...subscriptionLines, ...offerLines, ...productLines].join('\n'));
};

await getConvertedPrices(LIFETIME_PRICE);
console.log(await setSubscription());
console.log(await activateBasePlans());
const offerReports = await Promise.all(BASE_PLANS.map(setTrialOffer));
console.log(offerReports.join('\n'));
console.log(await setLifetime());
await printProducts();
