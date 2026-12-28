import { describe, expect, it } from 'vitest';

import { EMPTY_ENTITLEMENT, getEntitlementFromPurchases, getIsEntitled, type Entitlement, type OwnedPurchase } from './entitlement';

const NOW = new Date(2026, 11, 28, 12).getTime();
const DAY = 86_400_000;

const purchase = (overrides: Partial<OwnedPurchase>): OwnedPurchase => ({
  productId: 'com.firmandsteady.omaauto.pro.yearly',
  currentPlanId: null,
  expiresAt: NOW + 30 * DAY,
  isActive: true,
  ...overrides,
});

describe('getEntitlementFromPurchases', () => {
  it('returns no plan without purchases', () => {
    expect(getEntitlementFromPurchases([], NOW)).toEqual({ ...EMPTY_ENTITLEMENT, checkedAt: NOW });
  });

  it('takes the iOS yearly subscription with its expiry', () => {
    expect(getEntitlementFromPurchases([purchase({})], NOW)).toEqual({ plan: 'year', expiresAt: NOW + 30 * DAY, checkedAt: NOW });
  });

  it('prefers lifetime over a subscription and never expires it', () => {
    const entitlement = getEntitlementFromPurchases([purchase({}), purchase({ productId: 'com.firmandsteady.omaauto.pro.lifetime', expiresAt: null })], NOW);
    expect(entitlement.plan).toBe('lifetime');
    expect(entitlement.expiresAt).toBeNull();
  });

  it('maps the Android subscription base plan and gives an offline grace period', () => {
    const entitlement = getEntitlementFromPurchases([purchase({ productId: 'com.firmandsteady.omaauto.pro', currentPlanId: 'monthly', expiresAt: null })], NOW);
    expect(entitlement.plan).toBe('month');
    expect(entitlement.expiresAt).toBe(NOW + 7 * DAY);
  });

  it('ignores expired, inactive and unknown purchases', () => {
    const purchases = [purchase({ expiresAt: NOW - DAY }), purchase({ isActive: false }), purchase({ productId: 'other' })];
    expect(getEntitlementFromPurchases(purchases, NOW).plan).toBeNull();
  });
});

describe('getIsEntitled', () => {
  it('trusts a stored subscription until it expires', () => {
    const entitlement: Entitlement = { plan: 'month', expiresAt: NOW + DAY, checkedAt: NOW - 3 * DAY };
    expect(getIsEntitled(entitlement, NOW)).toBe(true);
    expect(getIsEntitled(entitlement, NOW + 2 * DAY)).toBe(false);
  });

  it('keeps lifetime forever and denies an empty entitlement', () => {
    expect(getIsEntitled({ plan: 'lifetime', expiresAt: null, checkedAt: 0 }, NOW)).toBe(true);
    expect(getIsEntitled(EMPTY_ENTITLEMENT, NOW)).toBe(false);
  });
});
