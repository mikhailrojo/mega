import { BadRequestException, Controller, Get, Header, Query, UseGuards } from '@nestjs/common';
import { ForecastService } from './forecast.service.js';
import { MAX_LATITUDE, MAX_LONGITUDE, MIN_LATITUDE, MIN_LONGITUDE } from './constants/virmalised.constants.js';
import { VirmalisedErrorCode } from './constants/error-codes.js';
import type { VirmalisedForecast } from './domain/forecast.js';
import { AppIdGuard } from '../../common/guards/app-id.guard.js';
import { AppScope } from '../../common/guards/app-scope.decorator.js';
import { VIRMALISED_APP_ID } from '../../apps-registry/apps-registry.constants.js';

const FORECAST_CACHE_CONTROL = 'public, max-age=300';

const isInRange = (value: number, min: number, max: number): boolean => Number.isFinite(value) && value >= min && value <= max;

@Controller(`apps/${VIRMALISED_APP_ID}/forecast`)
@AppScope(VIRMALISED_APP_ID)
@UseGuards(AppIdGuard)
export class ForecastController {
  constructor(private readonly forecastService: ForecastService) {}

  @Get()
  @Header('Cache-Control', FORECAST_CACHE_CONTROL)
  async getForecast(@Query('lat') latitudeQuery: string, @Query('lon') longitudeQuery: string): Promise<VirmalisedForecast> {
    const latitude = Number(latitudeQuery);
    const longitude = Number(longitudeQuery);
    if (!isInRange(latitude, MIN_LATITUDE, MAX_LATITUDE) || !isInRange(longitude, MIN_LONGITUDE, MAX_LONGITUDE)) {
      throw new BadRequestException(VirmalisedErrorCode.INVALID_LOCATION);
    }
    return this.forecastService.getForecast({ latitude, longitude });
  }
}
