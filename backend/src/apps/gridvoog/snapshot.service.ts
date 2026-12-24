import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import {
  HISTORY_WINDOW_HOURS,
  MILLISECONDS_IN_HOUR,
  NORD_POOL_ENABLED,
  NORD_POOL_ZONES,
  SNAPSHOT_TTL_MS,
  SOURCE_ELERING,
  SOURCE_NORD_POOL,
} from './constants/gridvoog.constants.js';
import { GridvoogErrorCode } from './constants/error-codes.js';
import type { ZonePrices } from './domain/price-zone.js';
import type { GridvoogSnapshot } from './domain/snapshot.js';
import type { SourceData } from './domain/source-data.js';
import { buildSnapshot } from './builders/snapshot.builder.js';
import { EleringClient } from './sources/elering.client.js';
import { NordPoolClient } from './sources/nord-pool.client.js';
import { getPreviousDate, getTallinnDay } from './utils/tallinn-time.js';

type CachedSnapshot = {
  snapshot: GridvoogSnapshot;
  builtAtMs: number;
};

const EMPTY_PRICES: ZonePrices = {};

@Injectable()
export class SnapshotService {
  private readonly logger = new Logger(SnapshotService.name);
  private cachedSnapshot: CachedSnapshot | undefined;
  private pendingSnapshot: Promise<GridvoogSnapshot> | undefined;

  constructor(
    private readonly eleringClient: EleringClient,
    private readonly nordPoolClient: NordPoolClient,
  ) {}

  async getSnapshot(): Promise<GridvoogSnapshot> {
    if (this.cachedSnapshot && Date.now() - this.cachedSnapshot.builtAtMs < SNAPSHOT_TTL_MS) {
      return this.cachedSnapshot.snapshot;
    }
    this.pendingSnapshot ??= this.getFreshSnapshot().finally(() => {
      this.pendingSnapshot = undefined;
    });
    return this.pendingSnapshot;
  }

  private async getFreshSnapshot(): Promise<GridvoogSnapshot> {
    try {
      const snapshot = buildSnapshot(await this.getSourceData(new Date()));
      this.cachedSnapshot = { snapshot, builtAtMs: Date.now() };
      return snapshot;
    } catch (error) {
      this.logger.error(GridvoogErrorCode.SNAPSHOT_UNAVAILABLE, { error: String(error) });
      if (this.cachedSnapshot) {
        return this.cachedSnapshot.snapshot;
      }
      throw new ServiceUnavailableException(GridvoogErrorCode.SNAPSHOT_UNAVAILABLE);
    }
  }

  private async getSourceData(generatedAt: Date): Promise<SourceData> {
    const day = getTallinnDay(generatedAt);
    const historyStartMs = generatedAt.getTime() - HISTORY_WINDOW_HOURS * MILLISECONDS_IN_HOUR;
    const [eleringPrices, systemLatest, systemHistory, crossBorderLatest, nordPoolPrices] = await Promise.all([
      this.eleringClient.getPrices(day.startMs, day.endMs),
      this.eleringClient.getSystemLatest(),
      this.eleringClient.getSystemHistory(historyStartMs, generatedAt.getTime()),
      this.eleringClient.getCrossBorderLatest(),
      this.getNordPoolPrices(day.date),
    ]);
    const hasNordPool = Object.keys(nordPoolPrices).length > 0;
    return {
      generatedAt,
      day,
      prices: { ...eleringPrices, ...nordPoolPrices },
      systemLatest,
      systemHistory,
      crossBorderLatest,
      sources: hasNordPool ? [SOURCE_ELERING, SOURCE_NORD_POOL] : [SOURCE_ELERING],
    };
  }

  private async getNordPoolPrices(date: string): Promise<ZonePrices> {
    if (!NORD_POOL_ENABLED) {
      return EMPTY_PRICES;
    }
    try {
      return await this.nordPoolClient.getPrices([getPreviousDate(date), date], NORD_POOL_ZONES);
    } catch (error) {
      this.logger.warn(GridvoogErrorCode.SOURCE_REQUEST_FAILED, { source: SOURCE_NORD_POOL, error: String(error) });
      return EMPTY_PRICES;
    }
  }
}
