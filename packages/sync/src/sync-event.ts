import type { EntityType, SyncOperation } from '@overthinking/domain';

export interface SyncEvent {
  id: string;
  userId: string;
  entityType: EntityType;
  entityId: string;
  operation: SyncOperation;
  payload: unknown;
  clientTimestamp: Date;
}

export interface SyncBatch {
  operations: SyncEvent[];
  deviceId: string;
  lastSyncedAt?: Date;
}

export interface SyncResult {
  synced: string[];
  conflicts: ConflictSummary[];
  failed: string[];
}

export interface ConflictSummary {
  entityType: EntityType;
  entityId: string;
  localVersion: number;
  serverVersion: number;
}
