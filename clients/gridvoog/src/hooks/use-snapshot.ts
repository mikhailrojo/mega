import { useQuery } from '@tanstack/react-query';
import { getSnapshot } from '../api/snapshot';
import { getDeviceUuid } from '../device/device-uuid';
import { SNAPSHOT_REFETCH_INTERVAL_MS, SNAPSHOT_STALE_TIME_MS } from '../constants/api';

const SNAPSHOT_QUERY_KEY = ['gridvoog', 'snapshot'];

export const useSnapshot = () =>
  useQuery({
    queryKey: SNAPSHOT_QUERY_KEY,
    queryFn: async () => getSnapshot(await getDeviceUuid()),
    staleTime: SNAPSHOT_STALE_TIME_MS,
    refetchInterval: SNAPSHOT_REFETCH_INTERVAL_MS,
  });
