import Dexie, { type Table } from 'dexie';
import type {
  Note,
  Task,
  Project,
  CanvasSession,
  SyncOperationRecord,
} from '@overthinking/domain';

export class OverthinkingDB extends Dexie {
  notes!: Table<Note>;
  tasks!: Table<Task>;
  projects!: Table<Project>;
  canvasSessions!: Table<CanvasSession>;
  syncQueue!: Table<SyncOperationRecord>;

  constructor() {
    super('OverthinkingDB');

    this.version(1).stores({
      notes: 'id, userId, syncStatus, updatedAt, status, type',
      tasks: 'id, userId, syncStatus, updatedAt, status, priority, dueDate',
      projects: 'id, userId, syncStatus, updatedAt, status',
      canvasSessions: 'id, userId, syncStatus, updatedAt',
      syncQueue: 'id, entityType, entityId, status, createdAt',
    });
  }
}

export const db = new OverthinkingDB();
