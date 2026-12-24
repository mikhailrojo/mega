import { useEffect, useState } from 'react';
import { getTracks } from './api/platform-api';
import type { Track } from './api/track';
import { getDeviceUuid } from './device/device-uuid';

type TracksState = {
  deviceUuid: string | null;
  tracks: Track[];
  error: string | null;
};

const INITIAL_TRACKS_STATE: TracksState = { deviceUuid: null, tracks: [], error: null };

export const useTracks = (): TracksState => {
  const [tracksState, setTracksState] = useState<TracksState>(INITIAL_TRACKS_STATE);

  useEffect(() => {
    const loadTracks = async (): Promise<undefined> => {
      const deviceUuid = await getDeviceUuid();
      try {
        setTracksState({ deviceUuid, tracks: await getTracks(deviceUuid), error: null });
      } catch (error) {
        setTracksState({ deviceUuid, tracks: [], error: String(error) });
      }
      return undefined;
    };
    void loadTracks();
  }, []);

  return tracksState;
};
