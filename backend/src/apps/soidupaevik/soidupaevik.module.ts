import { Module } from '@nestjs/common';
import { SoidupaevikController } from './soidupaevik.controller.js';
import { CompaniesClient } from './companies.client.js';

@Module({
  controllers: [SoidupaevikController],
  providers: [CompaniesClient],
})
export class SoidupaevikModule {}
