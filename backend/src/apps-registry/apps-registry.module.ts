import { Global, Module } from '@nestjs/common';
import { AppsRegistryService } from './apps-registry.service.js';
import { AppIdGuard } from '../common/guards/app-id.guard.js';

@Global()
@Module({
  providers: [AppsRegistryService, AppIdGuard],
  exports: [AppsRegistryService, AppIdGuard],
})
export class AppsRegistryModule {}
