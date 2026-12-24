import { Module } from '@nestjs/common';
import { AlertsService } from './alerts.service.js';
import { VirmalisedModule } from '../virmalised.module.js';
import { PushModule } from '../../../push/push.module.js';

@Module({
  imports: [VirmalisedModule, PushModule],
  providers: [AlertsService],
})
export class VirmalisedAlertsModule {}
