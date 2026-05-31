# Overthinking — Monorepo Technical Specification

## 1. Purpose

This document defines the technical specification for building **Overthinking** as a monorepo application.

Overthinking is a personal, offline-first, web/PWA application designed to work as an external brain. It allows users to freely capture thoughts through text, audio, tasks, and visual canvas sessions, organize them later into projects, manage tasks through a global Kanban board, and synchronize data when connectivity is available.

The monorepo must support a scalable architecture, clear boundaries between frontend, backend, shared packages, offline-first behavior, synchronization, versioning, conflict resolution, and future expansion into AI-powered organization features.

---

## 2. Product Principles

The technical architecture must support the following product principles:

1. **Everything can start unclassified**  
   Notes, tasks, and canvas sessions can be created without projects, tags, or categories.

2. **Capture first, organize later**  
   The user must be able to quickly capture thoughts without being forced to classify them upfront.

3. **Offline-first by design**  
   Core usage must work without internet access.

4. **Never lose user data**  
   Conflicts must preserve versions and allow the user to decide what to keep.

5. **The canvas is a thinking surface**  
   Canvas sessions are first-class entities, not simple attachments.

6. **The system helps, but does not decide for the user**  
   AI and suggestions may assist later, but user control remains central.

---

## 3. Monorepo Goals

The monorepo must provide:

- A unified development environment;
- Shared domain types between frontend and backend;
- Shared validation schemas;
- Shared utility packages;
- A clear separation between apps and libraries;
- Consistent linting, formatting, testing, and build commands;
- Support for web/PWA frontend;
- Support for NestJS backend;
- Support for offline-first data handling;
- Support for future mobile/TWA packaging;
- Support for future AI services.

---

## 4. Recommended Stack

## 4.1. Monorepo Tooling

Recommended options:

- **pnpm workspaces**;
- **Turborepo** or **Nx**.

Preferred recommendation:

```text
pnpm workspaces + Turborepo
```

Reasoning:

- Simpler setup;
- Good task orchestration;
- Great caching;
- Easy package boundaries;
- Works well with Angular and NestJS;
- Lower complexity than Nx for early-stage development.

Nx is also valid if stronger workspace generators, dependency graphs, and enterprise-level tooling are desired.

---

## 4.2. Frontend

- Angular;
- Angular PWA;
- TypeScript;
- RxJS;
- Angular CDK Drag Drop;
- Dexie.js for IndexedDB;
- Konva.js for canvas;
- Web APIs for audio recording;
- Service Worker;
- Optional: Angular Material, PrimeNG, or Tailwind.

Recommended UI approach:

```text
Angular + Angular Material or Tailwind + CDK
```

For a simple and polished MVP, Angular Material is a strong choice. Tailwind can be used if a more custom visual identity is desired.

---

## 4.3. Backend

- NestJS;
- TypeScript;
- PostgreSQL;
- Prisma ORM;
- JWT authentication;
- Refresh tokens;
- File/object storage for audio;
- Job queue for transcription processing;
- REST API for MVP;
- WebSocket only in future phases.

Recommended queue:

```text
BullMQ + Redis
```

Recommended object storage options:

- Local storage for development;
- S3-compatible storage for production;
- MinIO for local development if needed.

---

## 4.4. Shared Packages

- Shared domain types;
- Shared DTOs;
- Shared validation schemas;
- Shared constants;
- Shared sync contracts;
- Shared canvas contracts;
- Shared error codes;
- Shared utilities.

Recommended validation library:

```text
Zod
```

Reasoning:

- Runtime validation;
- Type inference;
- Works well across frontend and backend;
- Useful for sync payload validation.

---

## 5. Repository Structure

Recommended structure:

```text
overthinking/
├── apps/
│   ├── web/
│   │   └── Angular PWA application
│   └── api/
│       └── NestJS backend application
│
├── packages/
│   ├── domain/
│   │   └── Core domain types and business enums
│   ├── schemas/
│   │   └── Zod schemas and DTO contracts
│   ├── config/
│   │   └── Shared TypeScript, ESLint, Prettier configs
│   ├── sync/
│   │   └── Sync operation contracts, conflict models, versioning helpers
│   ├── canvas/
│   │   └── Canvas data model, element types, export contracts
│   ├── audio/
│   │   └── Audio metadata, transcription contracts, compression configs
│   └── utils/
│       └── Shared helpers
│
├── tooling/
│   ├── scripts/
│   └── generators/
│
├── docs/
│   ├── prd.md
│   ├── architecture.md
│   ├── api.md
│   ├── sync.md
│   ├── offline-first.md
│   └── canvas.md
│
├── docker/
│   ├── postgres/
│   ├── redis/
│   └── minio/
│
├── docker-compose.yml
├── pnpm-workspace.yaml
├── turbo.json
├── package.json
├── tsconfig.base.json
├── .eslintrc.cjs
├── .prettierrc
└── README.md
```

---

## 6. Applications

## 6.1. `apps/web`

The web application is the main user interface.

### Responsibilities

- Authentication screens;
- Dashboard;
- Quick capture;
- Inbox / loose thoughts;
- Notes;
- Audio recording;
- Projects;
- Tasks;
- Global Kanban;
- Project-filtered Kanban;
- Canvas sessions;
- Offline storage;
- Sync queue management;
- Conflict resolution UI;
- PWA installation;
- Local-first user experience.

### Key frontend modules

```text
apps/web/src/app/
├── core/
│   ├── auth/
│   ├── http/
│   ├── guards/
│   ├── interceptors/
│   └── config/
│
├── shared/
│   ├── components/
│   ├── directives/
│   ├── pipes/
│   └── ui/
│
├── features/
│   ├── dashboard/
│   ├── capture/
│   ├── notes/
│   ├── audio-notes/
│   ├── tasks/
│   ├── kanban/
│   ├── projects/
│   ├── canvas/
│   ├── sync/
│   └── settings/
│
├── data-access/
│   ├── local-db/
│   ├── repositories/
│   ├── sync-engine/
│   └── api-clients/
│
└── app.routes.ts
```

---

## 6.2. `apps/api`

The API application is responsible for authentication, persistence, synchronization, file storage, transcription jobs, and server-side validation.

### Responsibilities

- User authentication;
- Project CRUD;
- Note CRUD;
- Task CRUD;
- Canvas session CRUD;
- Audio upload;
- Transcription job orchestration;
- Sync operation ingestion;
- Conflict detection;
- Version storage;
- API validation;
- Authorization;
- Data ownership enforcement.

### Key backend modules

```text
apps/api/src/
├── main.ts
├── app.module.ts
│
├── modules/
│   ├── auth/
│   ├── users/
│   ├── projects/
│   ├── notes/
│   ├── tasks/
│   ├── kanban/
│   ├── canvas-sessions/
│   ├── audio/
│   ├── transcription/
│   ├── sync/
│   ├── versions/
│   └── storage/
│
├── common/
│   ├── guards/
│   ├── decorators/
│   ├── filters/
│   ├── interceptors/
│   └── errors/
│
├── database/
│   ├── prisma.service.ts
│   └── prisma.module.ts
│
└── jobs/
    ├── queues/
    └── processors/
```

---

## 7. Shared Packages

## 7.1. `packages/domain`

Contains pure domain types and enums.

Example:

```ts
export type SyncStatus =
  | 'synced'
  | 'pending'
  | 'syncing'
  | 'conflict'
  | 'failed';

export type NoteStatus =
  | 'loose'
  | 'suggested'
  | 'classified'
  | 'resolved'
  | 'archived';

export type TaskStatus =
  | 'backlog'
  | 'todo'
  | 'doing'
  | 'review'
  | 'done'
  | 'archived';
```

Rules:

- No framework-specific code;
- No Angular imports;
- No NestJS imports;
- No database imports;
- Only pure TypeScript.

---

## 7.2. `packages/schemas`

Contains Zod schemas for DTO validation.

Example:

```ts
import { z } from 'zod';

export const createNoteSchema = z.object({
  title: z.string().optional(),
  content: z.string().min(1),
  source: z.enum(['text', 'audio', 'canvas', 'imported']),
  type: z.enum(['note', 'idea', 'todo', 'decision', 'reminder']),
  projectIds: z.array(z.string().uuid()).default([]),
  tags: z.array(z.string()).default([]),
});

export type CreateNoteInput = z.infer<typeof createNoteSchema>;
```

Rules:

- Shared by frontend and backend;
- Backend must validate incoming requests with these schemas;
- Frontend forms may reuse the same schemas;
- Avoid duplicating DTO definitions.

---

## 7.3. `packages/sync`

Contains sync operation types, conflict models, and helper functions.

Responsibilities:

- Sync operation contracts;
- Conflict detection payload contracts;
- Conflict resolution types;
- Version metadata helpers;
- Sync status constants.

Example:

```ts
export type SyncEntityType =
  | 'note'
  | 'task'
  | 'project'
  | 'canvas_session';

export type SyncOperationType =
  | 'create'
  | 'update'
  | 'delete';

export interface SyncOperationPayload<T = unknown> {
  id: string;
  userId: string;
  entityType: SyncEntityType;
  entityId: string;
  operation: SyncOperationType;
  payload: T;
  localVersion: number;
  baseVersion: number;
  createdAt: string;
}
```

---

## 7.4. `packages/canvas`

Contains canvas-specific contracts.

Example:

```ts
export interface CanvasData {
  width: number;
  height: number;
  background?: string;
  elements: CanvasElement[];
  viewport?: {
    x: number;
    y: number;
    zoom: number;
  };
}

export type CanvasElementType =
  | 'freehand'
  | 'line'
  | 'arrow'
  | 'circle'
  | 'rectangle'
  | 'triangle'
  | 'text'
  | 'image';

export interface CanvasElement {
  id: string;
  type: CanvasElementType;
  x: number;
  y: number;
  points?: Array<{ x: number; y: number }>;
  width?: number;
  height?: number;
  radius?: number;
  strokeColor?: string;
  fillColor?: string;
  strokeWidth?: number;
  text?: string;
  createdAt: string;
  updatedAt: string;
}
```

---

## 7.5. `packages/audio`

Contains shared audio and transcription contracts.

Example:

```ts
export type AudioStatus =
  | 'recording'
  | 'saved'
  | 'compressed'
  | 'uploaded'
  | 'deleted';

export type TranscriptionStatus =
  | 'pending'
  | 'processing'
  | 'completed'
  | 'failed';

export interface AudioNoteMetadata {
  durationMs: number;
  mimeType: string;
  sizeBytes: number;
  compressedSizeBytes?: number;
  localPath?: string;
  remoteUrl?: string;
}
```

---

## 8. Domain Model

## 8.1. User

```ts
interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
}
```

---

## 8.2. Project

```ts
interface Project {
  id: string;
  userId: string;
  name: string;
  description?: string;
  status: 'active' | 'paused' | 'completed' | 'archived';
  color?: string;
  icon?: string;
  createdAt: string;
  updatedAt: string;
}
```

---

## 8.3. Note

```ts
interface Note {
  id: string;
  userId: string;
  title?: string;
  content: string;

  source: 'text' | 'audio' | 'canvas' | 'imported';
  type: 'note' | 'idea' | 'todo' | 'decision' | 'reminder';
  status: 'loose' | 'suggested' | 'classified' | 'resolved' | 'archived';

  audioUrl?: string;
  localAudioPath?: string;
  audioStatus?: 'recording' | 'saved' | 'compressed' | 'uploaded' | 'deleted';

  transcriptionText?: string;
  transcriptionStatus?: 'pending' | 'processing' | 'completed' | 'failed';

  keepOriginalAudio?: boolean;

  tags: string[];
  reminderAt?: string;

  version: number;
  lastSyncedVersion: number;
  syncStatus: SyncStatus;

  createdAt: string;
  updatedAt: string;
}
```

---

## 8.4. Task

```ts
interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;

  sourceNoteId?: string;

  status: 'backlog' | 'todo' | 'doing' | 'review' | 'done' | 'archived';
  priority: 'low' | 'medium' | 'high' | 'urgent';

  dueDate?: string;
  reminderAt?: string;

  version: number;
  lastSyncedVersion: number;
  syncStatus: SyncStatus;

  createdAt: string;
  updatedAt: string;
}
```

---

## 8.5. CanvasSession

```ts
interface CanvasSession {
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

  createdAt: string;
  updatedAt: string;
}
```

---

## 8.6. Relationship Tables

```ts
interface NoteProject {
  id: string;
  noteId: string;
  projectId: string;
  createdAt: string;
}
```

```ts
interface TaskProject {
  id: string;
  taskId: string;
  projectId: string;
  createdAt: string;
}
```

```ts
interface CanvasProject {
  id: string;
  canvasSessionId: string;
  projectId: string;
  createdAt: string;
}
```

---

## 8.7. EntityVersion

```ts
interface EntityVersion {
  id: string;
  userId: string;
  entityType: 'note' | 'task' | 'canvas_session';
  entityId: string;
  version: number;
  data: Record<string, unknown>;
  source: 'local' | 'server';
  reason: 'created' | 'updated' | 'conflict' | 'manual_restore' | 'autosave';
  createdAt: string;
}
```

---

## 8.8. SyncOperation

```ts
interface SyncOperation {
  id: string;
  userId: string;
  entityType: 'note' | 'task' | 'project' | 'canvas_session';
  entityId: string;
  operation: 'create' | 'update' | 'delete';
  payload: Record<string, unknown>;
  status: 'pending' | 'processing' | 'synced' | 'failed' | 'conflict';
  createdAt: string;
  syncedAt?: string;
}
```

---

## 9. Database Specification

## 9.1. Database

Use PostgreSQL as the main server-side database.

Use Prisma as ORM.

## 9.2. Required Tables

- users;
- projects;
- notes;
- tasks;
- canvas_sessions;
- note_projects;
- task_projects;
- canvas_projects;
- entity_versions;
- sync_operations;
- audio_assets;
- transcription_jobs;
- refresh_tokens.

## 9.3. Data Ownership

Every user-owned entity must include `userId`.

Backend must enforce ownership in every query.

A user must never access another user's data.

## 9.4. Soft Delete

Recommended for core entities:

- notes;
- tasks;
- projects;
- canvas sessions.

Add:

```ts
deletedAt?: Date;
```

Soft-deleted items should not appear in regular queries but may remain available for sync safety and conflict resolution.

---

## 10. Offline-first Specification

## 10.1. Local Storage

Use IndexedDB through Dexie.js.

The frontend must maintain local tables equivalent to the main user-owned entities:

- projects;
- notes;
- tasks;
- canvasSessions;
- noteProjects;
- taskProjects;
- canvasProjects;
- syncOperations;
- entityVersions;
- audioAssets.

## 10.2. Local Write Rule

All user actions must write locally first.

Flow:

```text
User action
↓
Write to IndexedDB
↓
Create SyncOperation
↓
Update UI immediately
↓
Attempt sync if online
```

## 10.3. Offline Status

The UI must clearly show whether data is:

- Saved locally;
- Pending sync;
- Syncing;
- Synced;
- In conflict;
- Failed to sync.

## 10.4. Sync Queue

The frontend sync engine must process pending operations in order.

Recommended behavior:

- Retry failed operations;
- Use exponential backoff;
- Pause when offline;
- Resume when online;
- Avoid duplicate operation processing;
- Mark conflicts explicitly.

---

## 11. Synchronization Specification

## 11.1. Sync Strategy

The application should use operation-based synchronization.

Each offline change creates a `SyncOperation`.

Example:

```json
{
  "id": "sync-op-001",
  "entityType": "note",
  "entityId": "note-001",
  "operation": "update",
  "baseVersion": 2,
  "localVersion": 3,
  "payload": {
    "content": "Updated local note content"
  },
  "createdAt": "2026-05-30T10:00:00.000Z"
}
```

## 11.2. Conflict Detection

A conflict occurs when:

```text
operation.baseVersion < server.currentVersion
```

Meaning: the local change was based on an older version than the current server version.

## 11.3. Conflict Resolution Options

MVP options:

1. Keep local version;
2. Keep server version;
3. Save both versions.

Future option:

4. Manual merge.

## 11.4. Server Response for Conflict

```ts
interface SyncConflictResponse {
  status: 'conflict';
  entityType: SyncEntityType;
  entityId: string;
  localVersion: unknown;
  serverVersion: unknown;
  baseVersion: number;
  currentServerVersion: number;
}
```

## 11.5. Version Preservation

Before applying any conflict resolution, the system must create an `EntityVersion` record.

The system must never silently discard a conflicting local version.

---

## 12. API Specification

## 12.1. API Style

Use REST for the MVP.

Base path:

```text
/api/v1
```

## 12.2. Authentication Endpoints

```text
POST /auth/register
POST /auth/login
POST /auth/refresh
POST /auth/logout
GET  /auth/me
```

## 12.3. Project Endpoints

```text
GET    /projects
GET    /projects/:id
POST   /projects
PATCH  /projects/:id
DELETE /projects/:id
```

## 12.4. Note Endpoints

```text
GET    /notes
GET    /notes/:id
POST   /notes
PATCH  /notes/:id
DELETE /notes/:id
POST   /notes/:id/convert-to-task
POST   /notes/:id/projects
DELETE /notes/:id/projects/:projectId
```

## 12.5. Task Endpoints

```text
GET    /tasks
GET    /tasks/:id
POST   /tasks
PATCH  /tasks/:id
DELETE /tasks/:id
POST   /tasks/:id/projects
DELETE /tasks/:id/projects/:projectId
```

## 12.6. Kanban Endpoints

```text
GET /kanban/global
GET /kanban/projects/:projectId
PATCH /kanban/tasks/:taskId/status
PATCH /kanban/tasks/reorder
```

## 12.7. Canvas Session Endpoints

```text
GET    /canvas-sessions
GET    /canvas-sessions/:id
POST   /canvas-sessions
PATCH  /canvas-sessions/:id
DELETE /canvas-sessions/:id
POST   /canvas-sessions/:id/projects
DELETE /canvas-sessions/:id/projects/:projectId
```

## 12.8. Audio Endpoints

```text
POST /audio/upload
DELETE /audio/:id
GET /audio/:id
```

## 12.9. Transcription Endpoints

```text
POST /transcriptions
GET  /transcriptions/:id
POST /transcriptions/:id/retry
```

## 12.10. Sync Endpoints

```text
POST /sync/push
GET  /sync/pull
POST /sync/resolve-conflict
GET  /sync/status
```

---

## 13. Frontend Feature Specification

## 13.1. Dashboard

The dashboard must show:

- Quick capture input;
- Record audio button;
- New task button;
- New canvas session button;
- Today summary;
- Loose thoughts;
- Ongoing tasks;
- Recent projects;
- Recent canvas sessions;
- Sync status.

Acceptance criteria:

- User can create a note from the dashboard;
- User can start audio recording from the dashboard;
- User can navigate to loose thoughts;
- User can see pending sync/conflicts;
- Dashboard works offline.

---

## 13.2. Notes

Features:

- Create note;
- Edit note;
- Delete/archive note;
- Link note to multiple projects;
- Add tags;
- Convert note to task;
- Mark as resolved;
- View transcription;
- Edit transcription.

Acceptance criteria:

- Notes can be created offline;
- Notes can exist without projects;
- Notes can belong to multiple projects;
- A note converted to a task remains stored;
- The created task references the original note.

---

## 13.3. Audio Notes

Features:

- Start recording;
- Stop recording;
- Cancel recording;
- Compress audio;
- Store audio locally;
- Create note from audio;
- Upload when online;
- Track transcription status;
- Edit transcription;
- Decide whether to keep or delete original audio.

Acceptance criteria:

- User can record audio offline;
- Audio is saved locally;
- Audio receives pending transcription status;
- Audio uploads when online;
- Transcription updates the note;
- User can delete original audio after transcription.

---

## 13.4. Tasks and Kanban

Features:

- Create task;
- Edit task;
- Delete/archive task;
- Assign priority;
- Assign due date;
- Link to multiple projects;
- Move across Kanban columns;
- View global Kanban;
- View project-filtered Kanban.

Acceptance criteria:

- Task can exist without project;
- Task appears in global Kanban;
- Project Kanban is a filter over global tasks;
- Drag-and-drop updates task status;
- Changes work offline and sync later.

---

## 13.5. Projects

Features:

- Create project;
- Edit project;
- Archive project;
- View project details;
- View linked notes;
- View linked tasks;
- View linked canvas sessions.

Acceptance criteria:

- Project can be created offline;
- Notes can be linked/unlinked;
- Tasks can be linked/unlinked;
- Canvas sessions can be linked/unlinked.

---

## 13.6. Canvas Sessions

Features:

- Create canvas session;
- Rename canvas session;
- Draw freehand;
- Select pen color;
- Select stroke width;
- Undo;
- Redo;
- Autosave locally;
- Store as vector JSON;
- Export PNG;
- Link to multiple projects.

Acceptance criteria:

- Canvas works offline;
- Canvas autosaves locally;
- Canvas data is persisted as JSON vector data;
- User can export PNG;
- User can reopen and continue editing a session;
- Undo and redo work during the editing session.

---

## 13.7. Conflict Resolution UI

Features:

- List conflicted items;
- Show local version;
- Show server version;
- Allow user to keep local;
- Allow user to keep server;
- Allow user to save both;
- Create version records.

Acceptance criteria:

- User can clearly understand conflict source;
- User can choose a resolution;
- No version is lost without record;
- Resolved item returns to synced state.

---

## 14. Canvas Technical Specification

## 14.1. Canvas Library

Recommended library:

```text
Konva.js
```

Reasoning:

- Good object model;
- Works well with layers;
- Supports freehand drawing;
- Supports export to image;
- Easier to model vector-like elements;
- Good fit for Angular integration.

Fabric.js is also valid, but Konva.js is recommended for this product.

## 14.2. Canvas Storage

Canvas must be stored as JSON vector data.

The JSON must include:

- Canvas dimensions;
- Background;
- Viewport;
- Elements;
- Element styles;
- Element geometry;
- Element timestamps.

## 14.3. Autosave

Recommended behavior:

- Save local draft every 3–5 seconds;
- Save immediately after major actions;
- Create version snapshot every 1–2 minutes;
- Create snapshot when closing the canvas;
- Create snapshot before conflict resolution.

## 14.4. Undo/Redo

Undo/redo should initially be local to the active editing session.

Future enhancement:

- Persistent undo history;
- Operation-level canvas history.

## 14.5. PNG Export

The frontend should generate PNG export directly from the canvas.

Requirements:

- Export visible canvas area;
- Preserve background;
- Preserve stroke colors and widths;
- Allow filename based on session name.

---

## 15. Audio Technical Specification

## 15.1. Recording

Use browser MediaRecorder API.

Initial format:

```text
audio/webm
```

Fallbacks may be added later.

## 15.2. Compression

The app must compress audio before upload.

Compression may happen:

- In browser if feasible;
- On backend after upload;
- Both in future.

For MVP, browser-side compression can be basic. Backend-side normalization can be added later.

## 15.3. Offline Audio

Audio recorded offline must be stored locally in IndexedDB as Blob metadata and binary content reference.

When online:

1. Upload audio;
2. Create transcription job;
3. Update note status;
4. Store transcription text;
5. Ask user whether to keep or remove original audio.

## 15.4. Transcription

Transcription should run asynchronously through a backend job.

Flow:

```text
Audio uploaded
↓
Transcription job created
↓
Queue processor sends audio to transcription provider
↓
Provider returns text
↓
Note is updated
↓
Frontend receives updated status on next sync/poll
```

---

## 16. Backend Architecture

## 16.1. Layering

Each module should follow this structure:

```text
module/
├── controllers/
├── services/
├── repositories/
├── dto/
├── mappers/
├── policies/
└── module.ts
```

## 16.2. Recommended Pattern

Use service-oriented modular architecture.

Avoid placing business rules directly inside controllers.

Controllers should:

- Validate request;
- Extract authenticated user;
- Call service;
- Return response.

Services should:

- Enforce business rules;
- Coordinate repositories;
- Create versions;
- Create sync records if needed;
- Validate ownership.

Repositories should:

- Encapsulate Prisma queries;
- Avoid business decisions.

---

## 17. Authentication and Authorization

## 17.1. Authentication

Use JWT access tokens and refresh tokens.

Required flows:

- Register;
- Login;
- Refresh token;
- Logout;
- Get current user.

## 17.2. Authorization

Every request must be scoped to the authenticated user.

Rules:

- User can only access own projects;
- User can only access own notes;
- User can only access own tasks;
- User can only access own canvas sessions;
- User can only access own audio assets;
- User can only resolve own conflicts.

---

## 18. Testing Strategy

## 18.1. Unit Tests

Required for:

- Domain helpers;
- Sync conflict detection;
- Versioning logic;
- Note-to-task conversion;
- Canvas serialization;
- Audio status transitions;
- Backend services.

## 18.2. Integration Tests

Required for:

- Auth flow;
- Note CRUD;
- Task CRUD;
- Project CRUD;
- Canvas session CRUD;
- Sync push;
- Conflict resolution;
- Audio upload;
- Transcription job lifecycle.

## 18.3. E2E Tests

Recommended tool:

```text
Playwright
```

Required flows:

- Register and login;
- Create text note offline;
- Create task without project;
- Move task in Kanban;
- Create project;
- Link note to project;
- Create canvas session;
- Draw and save canvas;
- Export canvas as PNG;
- Record audio note;
- Sync pending changes;
- Resolve conflict.

## 18.4. Offline Testing

Playwright should simulate offline mode.

Required scenarios:

- Create note offline;
- Create task offline;
- Create canvas offline;
- Return online and sync;
- Trigger conflict and resolve it.

---

## 19. Development Scripts

Recommended root scripts:

```json
{
  "scripts": {
    "dev": "turbo dev",
    "build": "turbo build",
    "lint": "turbo lint",
    "test": "turbo test",
    "test:e2e": "turbo test:e2e",
    "format": "prettier --write .",
    "typecheck": "turbo typecheck",
    "db:migrate": "pnpm --filter api prisma migrate dev",
    "db:studio": "pnpm --filter api prisma studio",
    "docker:up": "docker compose up -d",
    "docker:down": "docker compose down"
  }
}
```

---

## 20. Environment Variables

## 20.1. API

```text
DATABASE_URL=
REDIS_URL=
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
ACCESS_TOKEN_TTL=
REFRESH_TOKEN_TTL=
STORAGE_DRIVER=local|s3
S3_ENDPOINT=
S3_BUCKET=
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
TRANSCRIPTION_PROVIDER=
TRANSCRIPTION_API_KEY=
```

## 20.2. Web

```text
NG_APP_API_URL=
NG_APP_ENABLE_PWA=true
NG_APP_ENABLE_AUDIO=true
NG_APP_ENABLE_CANVAS=true
NG_APP_ENABLE_AI_SUGGESTIONS=false
```

---

## 21. Engineering Rules

## 21.1. General Rules

- Use TypeScript strict mode;
- Avoid `any` unless justified;
- Prefer shared schemas over duplicated DTOs;
- Keep domain logic out of UI components;
- Keep controllers thin;
- All user-owned data must be scoped by `userId`;
- All offline-capable writes must create sync operations;
- All conflict-prone entities must be versioned.

## 21.2. Frontend Rules

- Components should not call HTTP clients directly;
- Use repositories/data-access services;
- Local writes must happen before remote sync;
- UI must not block capture due to network state;
- Canvas autosave must be enabled;
- Audio recording must survive temporary offline state.

## 21.3. Backend Rules

- Validate all incoming payloads;
- Enforce ownership at service/repository level;
- Create entity versions before overwriting conflicted data;
- Never silently delete conflicting data;
- Soft delete core entities;
- Log sync failures with enough context.

---

## 22. MVP Definition of Done

The MVP is considered complete when:

- User can register and log in;
- User can install the app as a PWA;
- User can create notes offline;
- User can create audio notes offline;
- User can create tasks without projects;
- User can create projects;
- User can link notes, tasks, and canvas sessions to multiple projects;
- User can use a global Kanban board;
- User can filter Kanban by project;
- User can create and edit canvas sessions offline;
- Canvas is stored as JSON vector data;
- User can export canvas as PNG;
- App synchronizes pending changes when online;
- App detects conflicts;
- User can resolve conflicts by choosing local, server, or both;
- Versions are preserved for notes, tasks, and canvas sessions;
- Basic alerts exist for loose thoughts, pending audio transcription, unsynced data, and conflicts;
- Core flows are covered by automated tests.

---

## 23. Future Architecture Considerations

## 23.1. AI Organization Layer

Future package:

```text
packages/ai-contracts
apps/ai-worker
```

Possible features:

- Suggest project;
- Suggest tags;
- Suggest note type;
- Explain suggestion;
- Detect duplicates;
- Summarize projects;
- Suggest next actions.

## 23.2. Sharing Layer

Future entities:

- ShareLink;
- ProjectShare;
- CanvasShare;
- Permission;
- Collaborator.

## 23.3. Realtime Collaboration

Future stack:

- WebSocket;
- CRDT or operational transforms for canvas;
- Presence indicators;
- Shared sessions.

Realtime collaboration must not be included in the MVP.

---

## 24. Final Technical Direction

Overthinking should be built as a TypeScript monorepo using Angular PWA for the frontend, NestJS for the backend, PostgreSQL for persistence, Dexie.js for offline IndexedDB storage, and shared packages for domain contracts, validation schemas, sync logic, canvas models, and audio models.

The architecture must prioritize offline-first behavior, local-first writes, reliable synchronization, explicit conflict resolution, and version preservation.

The first version should avoid unnecessary complexity, especially around AI and realtime collaboration. The MVP must focus on building a reliable personal external brain that works even when the user has no internet connection.

