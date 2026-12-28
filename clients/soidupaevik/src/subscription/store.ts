import { Platform } from 'react-native';
import {
  deepLinkToSubscriptions,
  fetchProducts,
  finishTransaction,
  getAvailablePurchases,
  initConnection,
  purchaseErrorListener,
  purchaseUpdatedListener,
  requestPurchase,
  restorePurchases,
  type Product,
  type ProductSubscription,
  type Purchase,
  type SubscriptionOffer,
} from 'expo-iap';

import { getStoredValue, setStoredValue } from '../storage/database';
import { EMPTY_ENTITLEMENT, getEntitlementFromPurchases, type Entitlement, type OwnedPurchase } from './entitlement';
import {
  ANDROID_BASE_PLAN_IDS,
  ANDROID_SUBSCRIPTION_ID,
  PLAN_PRODUCT_IDS,
  PLANS,
  type Plan,
} from './plans';

export type StoreOffer = {
  price: string;
  euroAmount: number | null;
  offerToken: string | null;
};

export type StoreOffers = Partial<Record<Plan, StoreOffer>>;

const ENTITLEMENT_KEY = 'entitlement';
const ANDROID_PLATFORM = 'android';
const APP_PACKAGE = 'com.firmandsteady.omaauto';
const EURO_CURRENCY = 'EUR';
const MICROS = 1_000_000;
const PURCHASED_STATE = 'purchased';

let connectionPromise: Promise<boolean> | undefined;

const getIsAndroid = (): boolean => Platform.OS === ANDROID_PLATFORM;

const getConnected = (): Promise<boolean> => {
  connectionPromise ??= initConnection().catch(() => false);
  return connectionPromise;
};

export const getStoredEntitlement = async (): Promise<Entitlement> => (await getStoredValue<Entitlement>(ENTITLEMENT_KEY)) ?? EMPTY_ENTITLEMENT;

const getOwnedPurchase = (purchase: Purchase): OwnedPurchase => ({
  productId: purchase.productId,
  currentPlanId: purchase.currentPlanId ?? null,
  expiresAt: 'expirationDateIOS' in purchase ? (purchase.expirationDateIOS ?? null) : null,
  isActive: purchase.purchaseState === PURCHASED_STATE,
});

const setEntitlementFromStore = async (): Promise<Entitlement> => {
  const purchases = await getAvailablePurchases();
  const entitlement = getEntitlementFromPurchases(purchases.map(getOwnedPurchase), Date.now());
  await setStoredValue(ENTITLEMENT_KEY, entitlement);
  return entitlement;
};

export const getRefreshedEntitlement = async (): Promise<Entitlement> => {
  if (!(await getConnected())) {
    return getStoredEntitlement();
  }
  try {
    return await setEntitlementFromStore();
  } catch {
    return getStoredEntitlement();
  }
};

const getEuroAmount = (amount: number | null | undefined, currency: string | null | undefined): number | null =>
  currency === EURO_CURRENCY && typeof amount === 'number' ? amount : null;

const getAndroidRecurringPrice = (offer: SubscriptionOffer): Pick<StoreOffer, 'price' | 'euroAmount'> => {
  const phase = offer.pricingPhasesAndroid?.pricingPhaseList.at(-1);
  return phase === undefined
    ? { price: offer.displayPrice, euroAmount: null }
    : { price: phase.formattedPrice, euroAmount: getEuroAmount(Number(phase.priceAmountMicros) / MICROS, phase.priceCurrencyCode) };
};

const getAndroidPlanOffer = (subscription: ProductSubscription, plan: Exclude<Plan, 'lifetime'>): StoreOffer | null => {
  const planOffers = (subscription.subscriptionOffers ?? []).filter((offer) => offer.basePlanIdAndroid === ANDROID_BASE_PLAN_IDS[plan]);
  const chosenOffer = planOffers.find((offer) => !offer.id) ?? planOffers.at(0);
  if (chosenOffer === undefined) {
    return null;
  }
  return { ...getAndroidRecurringPrice(chosenOffer), offerToken: chosenOffer.offerTokenAndroid ?? null };
};

const getSubscriptionOffers = (subscriptions: ProductSubscription[]): StoreOffers => {
  if (getIsAndroid()) {
    const subscription = subscriptions.find((product) => product.id === ANDROID_SUBSCRIPTION_ID);
    if (subscription === undefined) {
      return {};
    }
    const yearOffer = getAndroidPlanOffer(subscription, 'year');
    const monthOffer = getAndroidPlanOffer(subscription, 'month');
    return { ...(yearOffer === null ? {} : { year: yearOffer }), ...(monthOffer === null ? {} : { month: monthOffer }) };
  }
  return subscriptions.reduce<StoreOffers>((offers, product) => {
    const plan = PLANS.find((planOption) => PLAN_PRODUCT_IDS[planOption] === product.id);
    return plan === undefined ? offers : { ...offers, [plan]: { price: product.displayPrice, euroAmount: getEuroAmount(product.price, product.currency), offerToken: null } };
  }, {});
};

const getSubscriptionSkus = (): string[] => (getIsAndroid() ? [ANDROID_SUBSCRIPTION_ID] : [PLAN_PRODUCT_IDS.year, PLAN_PRODUCT_IDS.month]);

const getIsSubscription = (product: Product | ProductSubscription): product is ProductSubscription => product.type === 'subs';

export const getStoreOffers = async (): Promise<StoreOffers> => {
  if (!(await getConnected())) {
    return {};
  }
  try {
    const subscriptions = ((await fetchProducts({ skus: getSubscriptionSkus(), type: 'subs' })) ?? []).filter(getIsSubscription);
    const lifetime = ((await fetchProducts({ skus: [PLAN_PRODUCT_IDS.lifetime], type: 'in-app' })) ?? []).find((product) => product.id === PLAN_PRODUCT_IDS.lifetime);
    const lifetimeOffer: StoreOffers = lifetime === undefined ? {} : { lifetime: { price: lifetime.displayPrice, euroAmount: getEuroAmount(lifetime.price, lifetime.currency), offerToken: null } };
    return { ...getSubscriptionOffers(subscriptions), ...lifetimeOffer };
  } catch {
    return {};
  }
};

const setSubscriptionRequested = async (plan: Exclude<Plan, 'lifetime'>, offers: StoreOffers): Promise<undefined> => {
  const offerToken = offers[plan]?.offerToken ?? null;
  await requestPurchase({
    type: 'subs',
    request: {
      apple: { sku: PLAN_PRODUCT_IDS[plan] },
      google: { skus: [ANDROID_SUBSCRIPTION_ID], subscriptionOffers: offerToken === null ? [] : [{ sku: ANDROID_SUBSCRIPTION_ID, offerToken }] },
    },
  });
  return undefined;
};

export const setPlanRequested = async (plan: Plan, offers: StoreOffers): Promise<undefined> => {
  if (!(await getConnected())) {
    return undefined;
  }
  if (plan === 'lifetime') {
    await requestPurchase({ type: 'in-app', request: { apple: { sku: PLAN_PRODUCT_IDS.lifetime }, google: { skus: [PLAN_PRODUCT_IDS.lifetime] } } });
    return undefined;
  }
  return setSubscriptionRequested(plan, offers);
};

export const getRestoredEntitlement = async (): Promise<Entitlement> => {
  if (!(await getConnected())) {
    return getStoredEntitlement();
  }
  try {
    await restorePurchases();
    return await setEntitlementFromStore();
  } catch {
    return getStoredEntitlement();
  }
};

export const setSubscriptionsManaged = async (): Promise<undefined> => {
  await deepLinkToSubscriptions({ skuAndroid: ANDROID_SUBSCRIPTION_ID, packageNameAndroid: APP_PACKAGE });
  return undefined;
};

export const setPurchaseListeners = (onEntitlement: (entitlement: Entitlement) => void, onFailed: () => void): (() => void) => {
  const updatedSubscription = purchaseUpdatedListener((purchase) => {
    void finishTransaction({ purchase, isConsumable: false })
      .then(setEntitlementFromStore)
      .then(onEntitlement)
      .catch(onFailed);
  });
  const errorSubscription = purchaseErrorListener(onFailed);
  return () => {
    updatedSubscription.remove();
    errorSubscription.remove();
  };
};
