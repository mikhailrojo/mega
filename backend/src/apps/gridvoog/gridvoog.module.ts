import { Module } from '@nestjs/common';
import { SnapshotController } from './snapshot.controller.js';
import { SnapshotService } from './snapshot.service.js';
import { EleringClient } from './sources/elering.client.js';
import { NordPoolClient } from './sources/nord-pool.client.js';

@Module({
  controllers: [SnapshotController],
  providers: [SnapshotService, EleringClient, NordPoolClient],
})
export class GridvoogModule {}
