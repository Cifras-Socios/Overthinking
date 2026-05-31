export type ConflictResolution = 'keep_local' | 'keep_server' | 'keep_both';

export interface ConflictPayload {
  localData: unknown;
  serverData: unknown;
  localVersion: number;
  serverVersion: number;
  localUpdatedAt: Date;
  serverUpdatedAt: Date;
}
