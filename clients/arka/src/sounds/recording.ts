const SECONDS_PER_MINUTE = 60;
const SECONDS_PART_LENGTH = 2;

export const OWN_SOUND_MAX_SECONDS = 30;

export const formatRecordingDuration = (seconds: number): string => {
  const wholeSeconds = Math.min(OWN_SOUND_MAX_SECONDS, Math.max(0, Math.floor(seconds)));
  return `${Math.floor(wholeSeconds / SECONDS_PER_MINUTE)}:${String(wholeSeconds % SECONDS_PER_MINUTE).padStart(SECONDS_PART_LENGTH, '0')}`;
};
