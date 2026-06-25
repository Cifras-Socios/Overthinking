import { Injectable } from '@angular/core';
import type { Note, SyncOperationRecord } from '@overthinking/domain';
import { db } from '../local-db/db';

@Injectable({ providedIn: 'root' })
export class NotesRepository {
  async getAll(userId: string): Promise<Note[]> {
    return db.notes.where('userId').equals(userId).toArray();
  }

  async getByStatus(userId: string, status: string): Promise<Note[]> {
    return db.notes
      .where('userId')
      .equals(userId)
      .and((note) => note.status === status)
      .toArray();
  }

  async getById(id: string): Promise<Note | undefined> {
    return db.notes.get(id);
  }

  async create(note: Partial<Note> & { id: string; userId: string; content: string }): Promise<Note> {
    const now = new Date();
    const newNote: Note = {
      id: note.id,
      userId: note.userId,
      title: note.title,
      content: note.content,
      source: note.source ?? 'text',
      type: note.type ?? 'note',
      status: note.status ?? 'loose',
      tags: note.tags ?? [],
      version: 1,
      lastSyncedVersion: 0,
      syncStatus: 'pending',
      createdAt: now,
      updatedAt: now,
    };

    await db.notes.add(newNote);

    const syncRecord: SyncOperationRecord = {
      id: `sync_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      userId: note.userId,
      entityType: 'note',
      entityId: note.id,
      operation: 'create',
      payload: newNote as unknown as object,
      status: 'pending',
      createdAt: now,
    };
    await db.syncQueue.add(syncRecord);

    return newNote;
  }

  async update(id: string, changes: Partial<Note>): Promise<void> {
    const existing = await db.notes.get(id);
    if (!existing) return;

    const updated = {
      ...changes,
      syncStatus: 'pending' as const,
      updatedAt: new Date(),
      version: existing.version + 1,
    };

    await db.notes.update(id, updated);

    const syncRecord: SyncOperationRecord = {
      id: `sync_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      userId: existing.userId,
      entityType: 'note',
      entityId: id,
      operation: 'update',
      payload: updated as unknown as object,
      status: 'pending',
      createdAt: new Date(),
    };
    await db.syncQueue.add(syncRecord);
  }

  async assignToProjects(id: string, projectIds: string[]): Promise<void> {
    const existing = await db.notes.get(id);
    if (!existing) return;

    const updated = {
      status: 'classified' as const,
      syncStatus: 'pending' as const,
      updatedAt: new Date(),
      version: existing.version + 1,
    };

    await db.notes.update(id, updated);

    // Sync payload includes projectIds as a non-model field — the sync service handles it
    const syncRecord: SyncOperationRecord = {
      id: `sync_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      userId: existing.userId,
      entityType: 'note',
      entityId: id,
      operation: 'update',
      payload: { ...updated, projectIds } as unknown as object,
      status: 'pending',
      createdAt: new Date(),
    };
    await db.syncQueue.add(syncRecord);
  }

  async delete(id: string): Promise<void> {
    const existing = await db.notes.get(id);
    if (!existing) return;

    await db.notes.delete(id);

    const syncRecord: SyncOperationRecord = {
      id: `sync_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      userId: existing.userId,
      entityType: 'note',
      entityId: id,
      operation: 'delete',
      payload: { id } as unknown as object,
      status: 'pending',
      createdAt: new Date(),
    };
    await db.syncQueue.add(syncRecord);
  }
}
