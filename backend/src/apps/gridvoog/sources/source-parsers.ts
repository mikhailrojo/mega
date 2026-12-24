import { ELERING_ZONE_KEYS, MILLISECONDS_IN_SECOND } from '../constants/gridvoog.constants.js';
import type { PricePoint, PriceZone, ZonePrices } from '../domain/price-zone.js';
import type { EleringPriceResponse, NordPoolResponse } from '../domain/source-responses.js';

export const parseEleringPrices = (response: EleringPriceResponse): ZonePrices =>
  Object.fromEntries(
    Object.entries(ELERING_ZONE_KEYS).map(([zone, key]) => [
      zone,
      (response.data[key ?? ''] ?? []).map(
        (point): PricePoint => ({ timestampMs: point.timestamp * MILLISECONDS_IN_SECOND, price: point.price }),
      ),
    ]),
  );

export const parseNordPoolPrices = (responses: NordPoolResponse[], zones: PriceZone[]): ZonePrices => {
  const entries = responses.flatMap((response) => response.multiAreaEntries);
  return Object.fromEntries(
    zones.map((zone) => [
      zone,
      entries.flatMap((entry): PricePoint[] => {
        const price = entry.entryPerArea[zone];
        return price === undefined ? [] : [{ timestampMs: Date.parse(entry.deliveryStart), price }];
      }),
    ]),
  );
};
