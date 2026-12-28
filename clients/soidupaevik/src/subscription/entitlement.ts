import { ANDROID_BASE_PLAN_IDS, ANDROID_SUBSCRIPTION_ID, PLAN_PRODUCT_IDS, type Plan } from './plans';

export type Entitlement = {
  plan: Plan | null;
  expiresAt: number | null;
  checkedAt: number;
};

export type OwnedPurchase = {
  productId: string;
  currentPlanId: string | null;
  expiresAt: number | null;
  isActive: boolean;
};

const MS_PER_DAY = 86_400_000;
const OFFLINE_GRACE_DAYS = 7;

export const EMPTY_ENTITLEMENT: Entitlement = { plan: null, expiresAt: null, checkedAt: 0 };

const PLAN_RANK: Record<Plan, number> = { lifetime: 3, year: 2, month: 1 };

const getPlanByAndroidBasePlan = (basePlanId: string | null): Plan =>
  basePlanId === ANDROID_BASE_PLAN_IDS.month ? 'month' : 'year';

const getPurchasePlan = (purchase: OwnedPurchase): Plan | null => {
  if (purchase.productId === PLAN_PRODUCT_IDS.lifetime) {
    return 'lifetime';
  }
  if (purchase.productId === PLAN_PRODUCT_IDS.year) {
    return 'year';
  }
  if (purchase.productId === PLAN_PRODUCT_IDS.month) {
    return 'month';
  }
  if (purchase.productId === ANDROID_SUBSCRIPTION_ID) {
    return getPlanByAndroidBasePlan(purchase.currentPlanId);
  }
  return null;
};

const getPurchaseExpiry = (purchase: OwnedPurchase, plan: Plan, now: number): number | null => {
  if (plan === 'lifetime') {
    return null;
  }
  return purchase.expiresAt ?? now + OFFLINE_GRACE_DAYS * MS_PER_DAY;
};

export const getEntitlementFromPurchases = (purchases: OwnedPurchase[], now: number): Entitlement =>
  purchases.reduce<Entitlement>(
    (best, purchase) => {
      const plan = getPurchasePlan(purchase);
      if (plan === null || !purchase.isActive) {
        return best;
      }
      const expiresAt = getPurchaseExpiry(purchase, plan, now);
      if (plan !== 'lifetime' && expiresAt !== null && expiresAt <= now) {
        return best;
      }
      if (best.plan !== null && PLAN_RANK[best.plan] >= PLAN_RANK[plan]) {
        return best;
      }
      return { plan, expiresAt, checkedAt: now };
    },
    { ...EMPTY_ENTITLEMENT, checkedAt: now },
  );

export const getIsEntitled = (entitlement: Entitlement, now: number): boolean => {
  if (entitlement.plan === 'lifetime') {
    return true;
  }
  return entitlement.plan !== null && entitlement.expiresAt !== null && entitlement.expiresAt > now;
};
