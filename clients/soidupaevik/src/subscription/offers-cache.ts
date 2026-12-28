import { getStoredValue, setStoredValue } from '../storage/database';
import { getStoreOffers, type StoreOffers } from './store';

const OFFERS_KEY = 'store-offers';

let loadedOffers: StoreOffers | null = null;

export const getLoadedOffers = (): StoreOffers | null => loadedOffers;

export const getPreloadedOffers = async (): Promise<StoreOffers> => {
  loadedOffers ??= await getStoredValue<StoreOffers>(OFFERS_KEY);
  const storeOffers = await getStoreOffers();
  if (Object.keys(storeOffers).length === 0) {
    return loadedOffers ?? {};
  }
  loadedOffers = storeOffers;
  await setStoredValue(OFFERS_KEY, storeOffers);
  return storeOffers;
};
