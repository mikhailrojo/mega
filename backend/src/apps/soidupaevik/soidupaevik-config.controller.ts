import { Controller, Get, UseGuards } from '@nestjs/common';
import { getAppConfig } from './app-config.js';
import type { AppConfigOutput } from './domain/app-config.js';
import { AppIdGuard } from '../../common/guards/app-id.guard.js';
import { AppScope } from '../../common/guards/app-scope.decorator.js';
import { SOIDUPAEVIK_APP_ID } from '../../apps-registry/apps-registry.constants.js';

@Controller(`apps/${SOIDUPAEVIK_APP_ID}/config`)
@AppScope(SOIDUPAEVIK_APP_ID)
@UseGuards(AppIdGuard)
export class SoidupaevikConfigController {
  @Get()
  getConfig(): AppConfigOutput {
    return getAppConfig();
  }
}
