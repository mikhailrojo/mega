import { Injectable } from '@nestjs/common';
import { ELERING_API_URL } from '../constants/gridvoog.constants.js';
import type { ZonePrices } from '../domain/price-zone.js';
import type {
  EleringCrossBorderPoint,
  EleringCrossBorderResponse,
  EleringPriceResponse,
  EleringSystemPoint,
  EleringSystemResponse,
} from '../domain/source-responses.js';
import { GridvoogErrorCode } from '../constants/error-codes.js';
import { fetchJson } from './fetch-json.js';
import { parseEleringPrices } from './source-parsers.js';

const getRangeQuery = (startMs: number, endMs: number): string =>
  `start=${new Date(startMs).toISOString()}&end=${new Date(endMs).toISOString()}`;

const getLatestPoint = <Point>(points: Point[]): Point => {
  const latestPoint = points.at(-1);
  if (latestPoint === undefined) {
    throw new Error(GridvoogErrorCode.SOURCE_REQUEST_FAILED);
  }
  return latestPoint;
};

@Injectable()
export class EleringClient {
  async getPrices(startMs: number, endMs: number): Promise<ZonePrices> {
    const response = await fetchJson<EleringPriceResponse>(`${ELERING_API_URL}/nps/price?${getRangeQuery(startMs, endMs)}`);
    return parseEleringPrices(response);
  }

  async getSystemLatest(): Promise<EleringSystemPoint> {
    const response = await fetchJson<EleringSystemResponse>(`${ELERING_API_URL}/system/latest`);
    return getLatestPoint(response.data);
  }

  async getSystemHistory(startMs: number, endMs: number): Promise<EleringSystemPoint[]> {
    const response = await fetchJson<EleringSystemResponse>(`${ELERING_API_URL}/system?${getRangeQuery(startMs, endMs)}`);
    return response.data;
  }

  async getCrossBorderLatest(): Promise<EleringCrossBorderPoint> {
    const response = await fetchJson<EleringCrossBorderResponse>(`${ELERING_API_URL}/transmission/cross-border/latest`);
    return getLatestPoint(response.data);
  }
}
