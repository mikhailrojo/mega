export const APNS_HOSTS = {
  sandbox: 'https://api.sandbox.push.apple.com',
  production: 'https://api.push.apple.com',
} as const;
export const LIVE_ACTIVITY_TOPIC = 'com.firmandsteady.omaauto.push-type.liveactivity';
export const LIVE_ACTIVITY_PUSH_TYPE = 'liveactivity';
export const LIVE_ACTIVITY_PRIORITY = '10';
export const LIVE_ACTIVITY_ATTRIBUTES_TYPE = 'LiveActivityAttributes';
export const LIVE_ACTIVITY_NAME = 'TripActivity';
export const LIVE_ACTIVITY_START_EVENT = 'start';
export const APNS_JWT_LIFETIME_MS = 50 * 60 * 1000;
export const APNS_REQUEST_TIMEOUT_MS = 10_000;
export const APNS_TOKEN_PATTERN = /^[0-9a-f]{64,200}$/;
export const LIVE_ACTIVITY_ENVIRONMENTS = ['sandbox', 'production'] as const;
export const LIVE_ACTIVITY_TEXT_MAX_LENGTH = 80;
export const LIVE_ACTIVITY_PROP_KEYS = ['title', 'subtitle', 'kmLabel', 'kmText', 'euroText', 'minutesText'] as const;
export const LIVE_ACTIVITY_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 90;
