export interface AudioUploadMetadata {
  noteId: string;
  originalFilename: string;
  mimeType: string;
  durationSeconds: number;
  sizeBytes: number;
}

export interface TranscriptionJobPayload {
  noteId: string;
  audioStoragePath: string;
  language?: string;
}

export interface TranscriptionResult {
  noteId: string;
  text: string;
  confidence?: number;
  language?: string;
}
