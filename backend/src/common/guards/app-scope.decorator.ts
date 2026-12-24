import { SetMetadata } from '@nestjs/common';

export const APP_SCOPE_METADATA_KEY = 'appScope';

export const AppScope = (appId: string) =>
  SetMetadata(APP_SCOPE_METADATA_KEY, appId);
