import type {
  AudioStatus,
  CanvasElementType,
  EntityType,
  NoteSource,
  NoteStatus,
  NoteType,
  ProjectStatus,
  SyncOperation,
  SyncOperationStatus,
  SyncStatus,
  TaskPriority,
  TaskStatus,
  TranscriptionStatus,
  VersionReason,
  VersionSource,
} from './enums';

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Project {
  id: string;
  userId: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  color?: string;
  icon?: string;
  syncStatus: SyncStatus;
  version: number;
  lastSyncedVersion: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Note {
  id: string;
  userId: string;
  title?: string;
  content: string;
  source: NoteSource;
  type: NoteType;
  status: NoteStatus;
  audioUrl?: string;
  localAudioPath?: string;
  audioStatus?: AudioStatus;
  transcriptionText?: string;
  transcriptionStatus?: TranscriptionStatus;
  audioDurationSeconds?: number;
  keepOriginalAudio?: boolean;
  tags: string[];
  reminderAt?: Date;
  version: number;
  lastSyncedVersion: number;
  syncStatus: SyncStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  sourceNoteId?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: Date;
  reminderAt?: Date;
  version: number;
  lastSyncedVersion: number;
  syncStatus: SyncStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CanvasPoint {
  x: number;
  y: number;
}

export interface CanvasElement {
  id: string;
  type: CanvasElementType;
  x: number;
  y: number;
  points?: CanvasPoint[];
  width?: number;
  height?: number;
  radius?: number;
  strokeColor?: string;
  fillColor?: string;
  strokeWidth?: number;
  text?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CanvasData {
  width: number;
  height: number;
  background?: string;
  elements: CanvasElement[];
  viewport?: { x: number; y: number; zoom: number };
}

export interface CanvasSession {
  id: string;
  userId: string;
  name: string;
  description?: string;
  data: CanvasData;
  thumbnailUrl?: string;
  visibility: 'private';
  version: number;
  lastSyncedVersion: number;
  syncStatus: SyncStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface NoteProject {
  id: string;
  noteId: string;
  projectId: string;
  createdAt: Date;
}

export interface TaskProject {
  id: string;
  taskId: string;
  projectId: string;
  createdAt: Date;
}

export interface CanvasProject {
  id: string;
  canvasSessionId: string;
  projectId: string;
  createdAt: Date;
}

export interface EntityVersion {
  id: string;
  userId: string;
  entityType: EntityType;
  entityId: string;
  version: number;
  data: object;
  source: VersionSource;
  reason: VersionReason;
  createdAt: Date;
}

export interface SyncOperationRecord {
  id: string;
  userId: string;
  entityType: EntityType;
  entityId: string;
  operation: SyncOperation;
  payload: object;
  status: SyncOperationStatus;
  createdAt: Date;
  syncedAt?: Date;
}
