export const AUDIO_DEFAULTS = {
  maxDurationSeconds: 300,
  mimeType: 'audio/webm;codecs=opus',
  fallbackMimeType: 'audio/ogg;codecs=opus',
  bitrate: 32000,
} as const;

export type AudioRetentionPolicy = 'keep' | 'delete_after_transcription' | 'ask';

export const DEFAULT_AUDIO_RETENTION_POLICY: AudioRetentionPolicy = 'ask';
