import { useEffect, useState } from 'react';

import { getLoadedOffers, getPreloadedOffers } from './offers-cache';
import { PLANS, type Plan } from './plans';
import type { StoreOffers } from './store';
import { getVisiblePlans } from './visible-plans';

const STORE_WAIT_MS = 800;

type PlanOffers = {
  offers: StoreOffers;
  visiblePlans: Plan[];
  isReady: boolean;
  setOffers: (offers: StoreOffers) => void;
};

const getOfferedPlans = (offers: StoreOffers): Plan[] => getVisiblePlans(PLANS.filter((plan) => offers[plan] !== undefined));

export const usePlanOffers = (): PlanOffers => {
  const [offers, setOffers] = useState<StoreOffers>(() => getLoadedOffers() ?? {});
  const [shownPlans, setShownPlans] = useState<Plan[] | null>(() => {
    const loadedOffers = getLoadedOffers();
    return loadedOffers === null ? null : getOfferedPlans(loadedOffers);
  });

  useEffect(() => {
    let isCurrent = true;
    const timer = setTimeout(() => setShownPlans((plans) => plans ?? PLANS), STORE_WAIT_MS);
    void getPreloadedOffers().then((loadedOffers) => {
      if (isCurrent) {
        setOffers(loadedOffers);
        setShownPlans((plans) => plans ?? getOfferedPlans(loadedOffers));
      }
    });
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, []);

  return { offers, visiblePlans: shownPlans ?? PLANS, isReady: shownPlans !== null, setOffers };
};
