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
  cpf?: string | null;
  plan: 'free' | 'premium';
  role: 'user' | 'admin';
  isDisabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type SubscriptionStatus =
  | 'trialing'
  | 'active'
  | 'past_due'
  | 'canceled'
  | 'incomplete';

export interface Subscription {
  id: string;
  userId: string;
  plan: string;
  status: SubscriptionStatus;
  trialEndsAt?: Date | null;
  currentPeriodStart?: Date | null;
  currentPeriodEnd?: Date | null;
  amountCents: number;
  currency: string;
  provider: string;
  providerSubscriptionId?: string | null;
  canceledAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SupportTicket {
  id: string;
  userId: string;
  title: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: Date;
  updatedAt: Date;
}

export interface TicketResponse {
  id: string;
  ticketId: string;
  authorId: string;
  content: string;
  isAdminResponse: boolean;
  createdAt: Date;
}

export interface AppError {
  id: string;
  message: string;
  stack?: string;
  context?: object;
  level: 'error' | 'warn';
  resolved: boolean;
  createdAt: Date;
}

export interface RequestLog {
  id: string;
  method: string;
  path: string;
  statusCode: number;
  duration: number;
  userId?: string;
  createdAt: Date;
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
