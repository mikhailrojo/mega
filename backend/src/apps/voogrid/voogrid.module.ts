import { Module } from '@nestjs/common';
import { SnapshotController } from './snapshot.controller.js';
import { PrivacyController } from './privacy.controller.js';
import { SnapshotService } from './snapshot.service.js';
import { EleringClient } from './sources/elering.client.js';
import { NordPoolClient } from './sources/nord-pool.client.js';

@Module({
  controllers: [SnapshotController, PrivacyController],
  providers: [SnapshotService, EleringClient, NordPoolClient],
})
export class VoogridModule {}
