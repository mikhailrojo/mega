import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/config.module.js';
import { HealthModule } from './health/health.module.js';
import { AppsRegistryModule } from './apps-registry/apps-registry.module.js';
import { FeedbackModule } from './feedback/feedback.module.js';
import { ArkaModule } from './apps/arka/arka.module.js';
import { GridvoogModule } from './apps/gridvoog/gridvoog.module.js';
import { VirmalisedModule } from './apps/virmalised/virmalised.module.js';
import { DatabaseModule } from './database/database.module.js';
import { EventsModule } from './events/events.module.js';
import { DigestModule } from './digest/digest.module.js';

const MONGO_MODULES = process.env.MONGODB_URI ? [DatabaseModule, EventsModule, DigestModule] : [];

@Module({
  imports: [AppConfigModule, HealthModule, AppsRegistryModule, FeedbackModule, ArkaModule, GridvoogModule, VirmalisedModule, ...MONGO_MODULES],
})
export class AppModule {}
