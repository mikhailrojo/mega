export type AppFeature = 'tracks' | 'snapshot' | 'forecast';

export type AppDefinition = {
  appId: string;
  iosBundleId: string;
  features: AppFeature[];
};
