import { Module } from '@nestjs/common';
import { ForecastController } from './forecast.controller.js';
import { ForecastService } from './forecast.service.js';
import { FmiClient } from './sources/fmi.client.js';
import { NoaaClient } from './sources/noaa.client.js';
import { OpenMeteoClient } from './sources/open-meteo.client.js';

@Module({
  controllers: [ForecastController],
  providers: [ForecastService, NoaaClient, OpenMeteoClient, FmiClient],
  exports: [ForecastService, FmiClient],
})
export class VirmalisedModule {}
