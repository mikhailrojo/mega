export type EventType =
  | 'app_open'
  | 'search'
  | 'word_open'
  | 'audio_played'
  | 'favorite_added'
  | 'favorite_removed'
  | 'language_installed'
  | 'language_install_failed'
  | 'interface_language_changed';

export type EventPayload = Record<string, string | number | boolean>;
