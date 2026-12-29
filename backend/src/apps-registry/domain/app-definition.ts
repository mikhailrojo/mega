export type AppFeature = 'tracks' | 'snapshot' | 'forecast' | 'groups';

export type AppDefinition = {
  appId: string;
  iosBundleId: string;
  features: AppFeature[];
  liveEventsLabel?: string;
};
