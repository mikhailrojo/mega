import { useQuery } from '@tanstack/react-query';
import { getSnapshot } from '../api/snapshot';
import { getDeviceUuid } from '../device/device-uuid';
import { SNAPSHOT_REFETCH_INTERVAL_MS, SNAPSHOT_STALE_TIME_MS } from '../constants/api';
import { useSettings } from '../settings/SettingsProvider';

const SNAPSHOT_QUERY_KEY = 'snapshot';

export const useSnapshot = () => {
  const { country } = useSettings();
  return useQuery({
    queryKey: [SNAPSHOT_QUERY_KEY, country],
    queryFn: async () => getSnapshot(await getDeviceUuid(), country),
    staleTime: SNAPSHOT_STALE_TIME_MS,
    refetchInterval: SNAPSHOT_REFETCH_INTERVAL_MS,
  });
};
