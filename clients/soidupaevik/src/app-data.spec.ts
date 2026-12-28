import { beforeEach, describe, expect, it, vi } from 'vitest';

import { setAppDataRefreshed } from './app-data';
import { getTrips } from './storage/database';
import { getAccessLevel, setLocationModeStarted } from './tracking/tracking';

vi.mock('./diagnostics/event-log', () => ({ setEventLogged: vi.fn().mockResolvedValue(undefined) }));
vi.mock('./home-widget/home-widget', () => ({ setHomeWidgetMonthShown: vi.fn() }));
vi.mock('./notifications/notifications', () => ({ getIsNotificationGranted: vi.fn().mockResolvedValue(false) }));
vi.mock('./storage/database', () => ({ getTrips: vi.fn() }));
vi.mock('./storage/profile', () => ({ getProfile: vi.fn().mockResolvedValue({ isOnboarded: true }), getOdometer: vi.fn().mockResolvedValue(45210) }));
vi.mock('./tracking/location-mode-store', () => ({ getStoredLocationMode: vi.fn().mockResolvedValue(null) }));
vi.mock('./tracking/standstill-check', () => ({ setStandstillTripsClosed: vi.fn().mockResolvedValue(undefined) }));
vi.mock('./tracking/tracking', () => ({
  getAccessLevel: vi.fn(),
  getIsTracking: vi.fn().mockResolvedValue(false),
  setLocationModeStarted: vi.fn().mockResolvedValue(undefined),
  setTrackingStopped: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('./trips/trip-service', () => ({
  getAutoTripState: vi.fn().mockResolvedValue(null),
  getManualTripState: vi.fn().mockResolvedValue(null),
  setMissingPlaceLabels: vi.fn().mockResolvedValue(undefined),
}));

const getListener = () => ({ onStored: vi.fn(), onSystem: vi.fn(), onStorageFailed: vi.fn() });

describe('setAppDataRefreshed', () => {
  beforeEach(() => {
    vi.mocked(getTrips).mockReset().mockResolvedValue([]);
    vi.mocked(getAccessLevel).mockReset().mockResolvedValue('always');
  });

  it('shows the stored data even when the location service never answers', async () => {
    vi.mocked(getAccessLevel).mockReturnValue(new Promise(() => undefined));
    const listener = getListener();
    void setAppDataRefreshed(listener);
    await vi.waitFor(() => expect(listener.onStored).toHaveBeenCalledWith({ profile: { isOnboarded: true }, trips: [], odometer: 45210 }));
    expect(listener.onSystem).not.toHaveBeenCalled();
  });

  it('keeps the shown data when tracking cannot start', async () => {
    vi.mocked(setLocationModeStarted).mockRejectedValueOnce(new Error('not allowed'));
    const listener = getListener();
    await setAppDataRefreshed(listener);
    expect(listener.onStored).toHaveBeenCalledTimes(3);
    expect(listener.onSystem).toHaveBeenCalledWith({ accessLevel: 'always', isNotificationGranted: false });
    expect(listener.onStorageFailed).not.toHaveBeenCalled();
  });

  it('reports a storage failure instead of staying silent', async () => {
    vi.mocked(getTrips).mockRejectedValueOnce(new Error('disk I/O error'));
    const listener = getListener();
    await setAppDataRefreshed(listener);
    expect(listener.onStorageFailed).toHaveBeenCalledOnce();
    expect(listener.onStored).not.toHaveBeenCalled();
  });
});
