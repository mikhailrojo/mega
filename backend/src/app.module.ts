import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/config.module.js';
import { HealthModule } from './health/health.module.js';
import { AppsRegistryModule } from './apps-registry/apps-registry.module.js';
import { FeedbackModule } from './feedback/feedback.module.js';
import { ArkaModule } from './apps/arka/arka.module.js';
import { VoogridModule } from './apps/voogrid/voogrid.module.js';
import { VirmalisedModule } from './apps/virmalised/virmalised.module.js';
import { DatabaseModule } from './database/database.module.js';
import { EventsModule } from './events/events.module.js';
import { DigestModule } from './digest/digest.module.js';
import { PushModule } from './push/push.module.js';
import { VirmalisedAlertsModule } from './apps/virmalised/alerts/virmalised-alerts.module.js';
import { SprintRaceModule } from './apps/sprint-race/sprint-race.module.js';
import { SoidupaevikModule } from './apps/soidupaevik/soidupaevik.module.js';
import { LiveActivityModule } from './apps/soidupaevik/live-activity/live-activity.module.js';

const MONGO_MODULES = process.env.MONGODB_URI ? [DatabaseModule, EventsModule, DigestModule, PushModule, VirmalisedAlertsModule, SprintRaceModule, LiveActivityModule] : [];

@Module({
  imports: [AppConfigModule, HealthModule, AppsRegistryModule, FeedbackModule, ArkaModule, VoogridModule, VirmalisedModule, SoidupaevikModule, ...MONGO_MODULES],
})
export class AppModule {}
