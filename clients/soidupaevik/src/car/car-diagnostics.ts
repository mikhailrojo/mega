import { getStoredValue, setStoredValue } from '../storage/database';

const CAR_LAST_CONNECTED_KEY = 'car-last-connected';
const CAR_LAST_DISCONNECTED_KEY = 'car-last-disconnected';

export type CarConnectionLog = {
  connectedAt: number | null;
  disconnectedAt: number | null;
};

export const setCarConnectionLogged = (isConnected: boolean, now: number): Promise<undefined> =>
  setStoredValue(isConnected ? CAR_LAST_CONNECTED_KEY : CAR_LAST_DISCONNECTED_KEY, now);

export const getCarConnectionLog = async (): Promise<CarConnectionLog> => ({
  connectedAt: await getStoredValue<number>(CAR_LAST_CONNECTED_KEY),
  disconnectedAt: await getStoredValue<number>(CAR_LAST_DISCONNECTED_KEY),
});
