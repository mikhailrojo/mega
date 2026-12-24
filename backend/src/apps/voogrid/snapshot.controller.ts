import { BadRequestException, Controller, Get, Header, Query, UseGuards } from '@nestjs/common';
import { SnapshotService } from './snapshot.service.js';
import { HOME_COUNTRY, SUPPORTED_COUNTRIES } from './constants/voogrid.constants.js';
import { VoogridErrorCode } from './constants/error-codes.js';
import type { VoogridSnapshot } from './domain/snapshot.js';
import { AppIdGuard } from '../../common/guards/app-id.guard.js';
import { AppScope } from '../../common/guards/app-scope.decorator.js';
import { VOOGRID_APP_ID } from '../../apps-registry/apps-registry.constants.js';

const SNAPSHOT_CACHE_CONTROL = 'public, max-age=60';

@Controller(`apps/${VOOGRID_APP_ID}/snapshot`)
@AppScope(VOOGRID_APP_ID)
@UseGuards(AppIdGuard)
export class SnapshotController {
  constructor(private readonly snapshotService: SnapshotService) {}

  @Get()
  @Header('Cache-Control', SNAPSHOT_CACHE_CONTROL)
  async getSnapshot(@Query('country') country: string = HOME_COUNTRY): Promise<VoogridSnapshot> {
    if (!SUPPORTED_COUNTRIES.some((supportedCountry) => supportedCountry === country)) {
      throw new BadRequestException(VoogridErrorCode.COUNTRY_NOT_SUPPORTED);
    }
    return this.snapshotService.getSnapshot();
  }
}
