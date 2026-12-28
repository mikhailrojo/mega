import { NativeModule, requireOptionalNativeModule } from 'expo';

export type ShortcutAction = 'start' | 'end';

export type ShortcutRequest = {
  id: string;
  action: ShortcutAction;
  requestedAt: number;
};

type ShortcutIntentsEvents = {
  onShortcutRequest: (request: ShortcutRequest) => void;
};

declare class ShortcutIntentsNativeModule extends NativeModule<ShortcutIntentsEvents> {
  getPendingRequests(): ShortcutRequest[];
  acknowledgeRequest(requestId: string): void;
  getLastRunAt(): number | null;
}

const shortcutIntents = requireOptionalNativeModule<ShortcutIntentsNativeModule>('ShortcutIntents');

export const getIsShortcutSupported = (): boolean => shortcutIntents !== null;

export const getPendingShortcutRequests = (): ShortcutRequest[] => shortcutIntents?.getPendingRequests() ?? [];

export const setShortcutRequestAcknowledged = (requestId: string): undefined => {
  shortcutIntents?.acknowledgeRequest(requestId);
  return undefined;
};

export const getLastShortcutRunAt = (): number | null => shortcutIntents?.getLastRunAt() ?? null;

export const addShortcutRequestListener = (listener: (request: ShortcutRequest) => void): (() => void) => {
  const subscription = shortcutIntents?.addListener('onShortcutRequest', listener);
  return () => subscription?.remove();
};

declare class ShortcutTileNativeModule extends NativeModule {
  setTripState(isTripActive: boolean | null, startLabel: string, endLabel: string): void;
  getIsTileAdded(): boolean;
  getIsTileRequestSupported(): boolean;
  requestTileAdded(label: string): Promise<boolean>;
}

const shortcutTile = requireOptionalNativeModule<ShortcutTileNativeModule>('ShortcutTile');

export const getIsTileSupported = (): boolean => shortcutTile !== null;

export const setTileTripState = (isTripActive: boolean | null, startLabel: string, endLabel: string): undefined => {
  shortcutTile?.setTripState(isTripActive, startLabel, endLabel);
  return undefined;
};

export const getIsTileAdded = (): boolean => shortcutTile?.getIsTileAdded() ?? false;

export const getIsTileRequestSupported = (): boolean => shortcutTile?.getIsTileRequestSupported() ?? false;

export const getRequestedTileAdded = (label: string): Promise<boolean> => shortcutTile?.requestTileAdded(label) ?? Promise.resolve(false);
