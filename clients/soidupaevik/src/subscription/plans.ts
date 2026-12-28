export type Plan = 'year' | 'month' | 'lifetime';

export const PLANS: Plan[] = ['year', 'month', 'lifetime'];

export const DEFAULT_PLAN: Plan = 'year';

export const PLAN_PRODUCT_IDS: Record<Plan, string> = {
  year: 'com.firmandsteady.omaauto.pro.yearly',
  month: 'com.firmandsteady.omaauto.pro.monthly',
  lifetime: 'com.firmandsteady.omaauto.pro.lifetime',
};

export const ANDROID_SUBSCRIPTION_ID = 'com.firmandsteady.omaauto.pro';

export const ANDROID_BASE_PLAN_IDS: Record<Exclude<Plan, 'lifetime'>, string> = {
  year: 'yearly',
  month: 'monthly',
};

export const IOS_SUBSCRIPTION_GROUP_ID = '22765342';

export const PLAN_PRICES_EUR: Record<Plan, number> = {
  year: 29,
  month: 3.99,
  lifetime: 39.99,
};

const MONTHS_PER_YEAR = 12;

export const YEAR_PRICE_PER_MONTH_EUR = Math.round((PLAN_PRICES_EUR.year / MONTHS_PER_YEAR) * 100) / 100;

export const TERMS_URL = 'https://omaauto.netlify.app/terms';

export const PRIVACY_URL = 'https://omaauto.netlify.app/privacy';
