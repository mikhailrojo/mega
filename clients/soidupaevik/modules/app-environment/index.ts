import { requireOptionalNativeModule } from 'expo';

export type ApsEnvironment = 'sandbox' | 'production';

type AppEnvironmentNativeModule = {
  getApsEnvironment(): string;
};

const SANDBOX: ApsEnvironment = 'sandbox';
const PRODUCTION: ApsEnvironment = 'production';

const appEnvironment = requireOptionalNativeModule<AppEnvironmentNativeModule>('AppEnvironment');

export const getApsEnvironment = (): ApsEnvironment => (appEnvironment?.getApsEnvironment() === SANDBOX ? SANDBOX : PRODUCTION);
