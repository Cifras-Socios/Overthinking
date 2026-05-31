export type SyncStatus = 'synced' | 'pending' | 'syncing' | 'conflict' | 'failed';

export type ProjectStatus = 'active' | 'paused' | 'completed' | 'archived';

export type NoteSource = 'text' | 'audio' | 'canvas' | 'imported';
export type NoteType = 'note' | 'idea' | 'todo' | 'decision' | 'reminder';
export type NoteStatus = 'loose' | 'suggested' | 'classified' | 'resolved' | 'archived';

export type AudioStatus = 'recording' | 'saved' | 'compressed' | 'uploaded' | 'deleted';
export type TranscriptionStatus = 'pending' | 'processing' | 'completed' | 'failed';

export type TaskStatus = 'backlog' | 'todo' | 'doing' | 'review' | 'done' | 'archived';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type CanvasElementType =
  | 'freehand'
  | 'line'
  | 'arrow'
  | 'circle'
  | 'rectangle'
  | 'triangle'
  | 'text'
  | 'image';

export type EntityType = 'note' | 'task' | 'project' | 'canvas_session';
export type VersionSource = 'local' | 'server';
export type VersionReason =
  | 'created'
  | 'updated'
  | 'conflict'
  | 'manual_restore'
  | 'autosave';

export type SyncOperation = 'create' | 'update' | 'delete';
export type SyncOperationStatus =
  | 'pending'
  | 'processing'
  | 'synced'
  | 'failed'
  | 'conflict';
