import { Module } from '@nestjs/common';
import { SoidupaevikController } from './soidupaevik.controller.js';
import { SoidupaevikConfigController } from './soidupaevik-config.controller.js';
import { CompaniesClient } from './companies.client.js';

@Module({
  controllers: [SoidupaevikController, SoidupaevikConfigController],
  providers: [CompaniesClient],
})
export class SoidupaevikModule {}
