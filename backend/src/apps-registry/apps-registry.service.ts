import { Injectable } from '@nestjs/common';
import { APPS } from './apps-registry.constants.js';
import type { AppDefinition } from './domain/app-definition.js';

@Injectable()
export class AppsRegistryService {
  getApp(appId: string): AppDefinition | undefined {
    return APPS[appId];
  }

  getAppIds(): string[] {
    return Object.keys(APPS);
  }
}
