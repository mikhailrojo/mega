import { Injectable } from '@nestjs/common';
import { NORD_POOL_API_URL, NORD_POOL_CURRENCY, NORD_POOL_MARKET } from '../constants/gridvoog.constants.js';
import type { PriceZone, ZonePrices } from '../domain/price-zone.js';
import type { NordPoolResponse } from '../domain/source-responses.js';
import { fetchJson } from './fetch-json.js';
import { parseNordPoolPrices } from './source-parsers.js';

@Injectable()
export class NordPoolClient {
  async getPrices(deliveryDates: string[], zones: PriceZone[]): Promise<ZonePrices> {
    const responses = await Promise.all(
      deliveryDates.map((deliveryDate) =>
        fetchJson<NordPoolResponse>(
          `${NORD_POOL_API_URL}?date=${deliveryDate}&market=${NORD_POOL_MARKET}&deliveryArea=${zones.join(',')}&currency=${NORD_POOL_CURRENCY}`,
        ),
      ),
    );
    return parseNordPoolPrices(responses, zones);
  }
}
