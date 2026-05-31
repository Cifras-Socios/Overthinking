# Overthinking — Implementation Roadmap

## 1. Purpose

This roadmap defines the recommended implementation plan for building **Overthinking** as an offline-first monorepo application.

The goal is to guide the development from repository setup to MVP delivery, ensuring that the most critical foundations are built first: monorepo structure, shared contracts, authentication, local-first storage, synchronization, notes, tasks, projects, Kanban, canvas sessions, audio notes, conflict resolution, and PWA support.

This roadmap intentionally avoids advanced AI, realtime collaboration, goals, and sharing features in the MVP.

---

## 2. Delivery Strategy

The implementation should follow an incremental approach:

1. Build the monorepo foundation;
2. Define shared domain contracts;
3. Implement backend persistence and authentication;
4. Implement frontend shell and local database;
5. Build offline-first capture flows;
6. Add synchronization;
7. Add core organization features;
8. Add canvas;
9. Add audio notes and transcription;
10. Add conflict resolution and versioning;
11. Add PWA polish and testing;
12. Stabilize the MVP.

The MVP must prioritize reliability over feature quantity.

---

## 3. Roadmap Overview

```text
Phase 0 — Project Foundation
Phase 1 — Domain Contracts and Database Model
Phase 2 — Authentication and User Context
Phase 3 — Frontend Shell and Local-first Infrastructure
Phase 4 — Notes and Loose Thoughts
Phase 5 — Projects and Relationships
Phase 6 — Tasks and Global Kanban
Phase 7 — Offline Sync Engine
Phase 8 — Versioning and Conflict Resolution
Phase 9 — Canvas Sessions
Phase 10 — Audio Notes and Transcription
Phase 11 — Dashboard and Alerts
Phase 12 — PWA, Testing, Hardening, and MVP Release
```

---

# Phase 0 — Project Foundation

## Goal

Create the monorepo foundation with consistent tooling, workspace structure, development scripts, linting, formatting, and local infrastructure.

## Deliverables

- Monorepo initialized;
- pnpm workspace configured;
- Turborepo configured;
- Angular app created;
- NestJS app created;
- Shared package structure created;
- Docker Compose configured;
- PostgreSQL configured;
- Redis configured;
- Optional MinIO configured;
- Base TypeScript configuration;
- ESLint and Prettier configuration;
- Root scripts configured.

## Technical Tasks

### Repository setup

- Create repository `overthinking`;
- Initialize `package.json`;
- Configure `pnpm-workspace.yaml`;
- Configure `turbo.json`;
- Configure root `tsconfig.base.json`;
- Configure `.editorconfig`;
- Configure `.prettierrc`;
- Configure ESLint;
- Configure `.gitignore`;
- Add root `README.md`.

### Apps setup

- Create `apps/web` with Angular;
- Create `apps/api` with NestJS;
- Ensure both apps use TypeScript strict mode;
- Add base environment files.

### Packages setup

Create initial packages:

```text
packages/domain
packages/schemas
packages/sync
packages/canvas
packages/audio
packages/utils
packages/config
```

### Local infrastructure

- Create `docker-compose.yml`;
- Add PostgreSQL service;
- Add Redis service;
- Add optional MinIO service;
- Add local environment sample files.

## Suggested Scripts

```json
{
  "dev": "turbo dev",
  "build": "turbo build",
  "lint": "turbo lint",
  "test": "turbo test",
  "typecheck": "turbo typecheck",
  "format": "prettier --write .",
  "docker:up": "docker compose up -d",
  "docker:down": "docker compose down"
}
```

## Acceptance Criteria

- Developer can install dependencies with `pnpm install`;
- Developer can start local infrastructure with `pnpm docker:up`;
- Developer can run frontend and backend locally;
- Developer can run lint and typecheck from the root;
- Shared packages can be imported by both apps.

---

# Phase 1 — Domain Contracts and Database Model

## Goal

Define the shared domain model, validation schemas, Prisma schema, and database migrations.

## Deliverables

- Shared domain types;
- Shared validation schemas;
- Prisma schema;
- Initial database migration;
- Database seed script;
- Core enums standardized.

## Technical Tasks

### Domain package

Create types and enums for:

- User;
- Project;
- Note;
- Task;
- CanvasSession;
- CanvasData;
- CanvasElement;
- EntityVersion;
- SyncOperation;
- SyncStatus;
- NoteStatus;
- TaskStatus;
- ProjectStatus;
- AudioStatus;
- TranscriptionStatus.

### Schemas package

Create Zod schemas for:

- Create project;
- Update project;
- Create note;
- Update note;
- Convert note to task;
- Create task;
- Update task;
- Create canvas session;
- Update canvas session;
- Create sync operation;
- Resolve conflict;
- Audio upload metadata.

### Prisma schema

Create models:

- User;
- RefreshToken;
- Project;
- Note;
- Task;
- CanvasSession;
- NoteProject;
- TaskProject;
- CanvasProject;
- EntityVersion;
- SyncOperation;
- AudioAsset;
- TranscriptionJob.

### Database rules

- Add `userId` to all user-owned entities;
- Add `version` to conflict-prone entities;
- Add `lastSyncedVersion` where needed;
- Add `syncStatus` where useful;
- Add `deletedAt` for soft delete;
- Add indexes for `userId`, `status`, `updatedAt`, `entityId`, and relationship tables.

## Acceptance Criteria

- Prisma migration runs successfully;
- Shared domain package builds;
- Shared schema package builds;
- Backend can import shared schemas;
- Frontend can import shared schemas;
- Database supports all MVP entities.

---

# Phase 2 — Authentication and User Context

## Goal

Implement authentication and user ownership enforcement.

## Deliverables

- Register endpoint;
- Login endpoint;
- Refresh token endpoint;
- Logout endpoint;
- Current user endpoint;
- JWT guards;
- Auth frontend flow;
- Route protection;
- User context available in frontend.

## Backend Tasks

- Create `auth` module;
- Create `users` module;
- Add password hashing;
- Add JWT access token generation;
- Add refresh token persistence;
- Add refresh token rotation;
- Add logout token invalidation;
- Add `JwtAuthGuard`;
- Add `CurrentUser` decorator;
- Add ownership helpers.

## Frontend Tasks

- Create login page;
- Create register page;
- Create auth service;
- Create token storage strategy;
- Create auth interceptor;
- Create route guards;
- Create current user store;
- Add logout action.

## Acceptance Criteria

- User can register;
- User can login;
- User can refresh session;
- User can logout;
- Protected routes require authentication;
- Backend endpoints are scoped to authenticated user.

---

# Phase 3 — Frontend Shell and Local-first Infrastructure

## Goal

Build the frontend application shell and local-first data infrastructure.

## Deliverables

- Main layout;
- Navigation;
- Dashboard placeholder;
- Local IndexedDB database;
- Repository abstraction;
- Online/offline detection;
- Sync status indicators;
- Basic local-first write pattern.

## Frontend Tasks

### App shell

- Create authenticated layout;
- Add sidebar navigation;
- Add topbar with sync status;
- Add mobile responsive navigation;
- Add empty dashboard;
- Add route structure.

### Local database

Set up Dexie.js tables:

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

### Data-access layer

Create repository services:

- `LocalProjectRepository`;
- `LocalNoteRepository`;
- `LocalTaskRepository`;
- `LocalCanvasRepository`;
- `LocalSyncOperationRepository`;
- `LocalEntityVersionRepository`.

### Connectivity

- Add online/offline service;
- Add observable network status;
- Add UI badge for offline state;
- Add pending sync indicator.

## Acceptance Criteria

- App shell works after login;
- User can navigate between empty modules;
- IndexedDB is initialized;
- App detects offline state;
- UI shows offline/sync status;
- Local repository pattern is available for features.

---

# Phase 4 — Notes and Loose Thoughts

## Goal

Implement text notes, loose thoughts, local-first note creation, editing, classification state, and note listing.

## Deliverables

- Create note;
- Edit note;
- Archive note;
- Resolve note;
- List notes;
- Loose thoughts view;
- Local-first persistence;
- Pending sync operation creation.

## Frontend Tasks

- Create note model adapter;
- Create note repository;
- Create note service;
- Create quick capture input;
- Create notes list page;
- Create note details/edit page;
- Create loose thoughts page;
- Add filters by status;
- Add local-first note creation;
- Create sync operation on note create/update/delete;
- Add status badges.

## Backend Tasks

- Create `notes` module;
- Add CRUD endpoints;
- Add user ownership enforcement;
- Add soft delete;
- Add note status updates;
- Add basic version increment on update;
- Add entity version creation for major updates.

## Acceptance Criteria

- User can create a text note offline;
- Note appears immediately in UI;
- Note is marked as pending sync;
- User can edit note offline;
- User can mark note as resolved;
- User can archive note;
- Loose notes appear in loose thoughts view;
- Backend supports note CRUD.

---

# Phase 5 — Projects and Relationships

## Goal

Implement projects and many-to-many relationships between notes and projects.

## Deliverables

- Project CRUD;
- Project list;
- Project details;
- Link note to multiple projects;
- Unlink note from project;
- Project-filtered notes;
- Local-first project operations.

## Frontend Tasks

- Create projects list page;
- Create project creation/edit modal;
- Create project details page;
- Add project selector component;
- Add multi-project selector for notes;
- Add local relationship tables;
- Create sync operations for project relationship changes.

## Backend Tasks

- Create `projects` module;
- Add CRUD endpoints;
- Add archive behavior;
- Add note-project relationship endpoints;
- Enforce ownership for both note and project;
- Add indexes for relationship queries.

## Acceptance Criteria

- User can create project offline;
- User can edit project;
- User can archive project;
- User can link a note to multiple projects;
- User can unlink a note from a project;
- Project details show linked notes.

---

# Phase 6 — Tasks and Global Kanban

## Goal

Implement tasks, note-to-task conversion, global Kanban, and project-filtered Kanban.

## Deliverables

- Task CRUD;
- Task can exist without project;
- Task can belong to multiple projects;
- Note can be converted into task;
- Global Kanban;
- Project-filtered Kanban;
- Drag-and-drop status updates.

## Frontend Tasks

- Create task repository;
- Create task service;
- Create task list;
- Create task details/edit modal;
- Add task creation form;
- Add note-to-task action;
- Add global Kanban board;
- Add project filter to Kanban;
- Add Angular CDK drag-and-drop;
- Add status update sync operation;
- Add task-project relationship UI.

## Backend Tasks

- Create `tasks` module;
- Add task CRUD endpoints;
- Add task-project relationship endpoints;
- Add note-to-task endpoint;
- Ensure note original is preserved;
- Add sourceNoteId support;
- Add Kanban endpoints;
- Add status update endpoint;
- Add reorder endpoint placeholder.

## Acceptance Criteria

- User can create task without project;
- Task appears in global Kanban;
- User can move task across columns;
- User can filter Kanban by project;
- User can link task to multiple projects;
- User can convert note into task;
- Original note remains stored;
- Created task references source note.

---

# Phase 7 — Offline Sync Engine

## Goal

Implement the core synchronization engine between IndexedDB and the backend.

## Deliverables

- Sync operation queue;
- Push sync endpoint;
- Pull sync endpoint;
- Local sync worker/service;
- Retry strategy;
- Sync status updates;
- Basic server reconciliation.

## Frontend Tasks

- Create `SyncEngineService`;
- Process pending operations in order;
- Pause processing while offline;
- Resume when online;
- Add exponential backoff;
- Mark operations as syncing/synced/failed/conflict;
- Update local entities after successful sync;
- Pull server changes after login and reconnect;
- Prevent duplicate operation execution.

## Backend Tasks

- Create `sync` module;
- Add `POST /sync/push`;
- Add `GET /sync/pull`;
- Validate sync operations;
- Apply create/update/delete operations;
- Return success, failure, or conflict;
- Add server-side idempotency check;
- Store processed sync operations.

## Acceptance Criteria

- Offline-created notes sync when online;
- Offline-created projects sync when online;
- Offline-created tasks sync when online;
- Failed sync operations retry;
- UI reflects sync progress;
- Server does not duplicate already processed operations.

---

# Phase 8 — Versioning and Conflict Resolution

## Goal

Implement entity versioning and user-driven conflict resolution.

## Deliverables

- Entity version records;
- Conflict detection;
- Conflict list UI;
- Conflict detail UI;
- Keep local;
- Keep server;
- Save both;
- Version preservation.

## Backend Tasks

- Create `versions` module;
- Add version creation on update;
- Add version creation before conflict overwrite;
- Detect conflict when `baseVersion < currentServerVersion`;
- Return local and server versions in conflict response;
- Add `POST /sync/resolve-conflict`;
- Implement keep local;
- Implement keep server;
- Implement save both.

## Frontend Tasks

- Add conflicted items page;
- Add conflict badge in navigation/topbar;
- Add conflict detail comparison view;
- Add resolution actions;
- Update local entity after resolution;
- Store resolved version locally;
- Clear conflict sync operation after resolution.

## Acceptance Criteria

- Conflict is detected when local operation is based on stale version;
- User can see local and server versions;
- User can keep local version;
- User can keep server version;
- User can save both versions;
- No conflicting data is silently discarded;
- Entity returns to synced state after resolution.

---

# Phase 9 — Canvas Sessions

## Goal

Implement offline-first canvas sessions with vector JSON storage, drawing tools, autosave, project relationships, and PNG export.

## Deliverables

- Canvas session CRUD;
- Canvas editor;
- Freehand pen;
- Color selector;
- Stroke width selector;
- Undo;
- Redo;
- Autosave;
- JSON vector persistence;
- Link canvas to projects;
- Export PNG.

## Frontend Tasks

- Install and configure Konva.js;
- Create canvas sessions list;
- Create canvas editor route;
- Create canvas toolbar;
- Implement freehand drawing;
- Implement color selection;
- Implement stroke width selection;
- Implement undo/redo stack;
- Implement local autosave every 3–5 seconds;
- Implement snapshot creation;
- Persist CanvasData to IndexedDB;
- Create sync operation for canvas update;
- Add PNG export from canvas;
- Add project linking UI.

## Backend Tasks

- Create `canvas-sessions` module;
- Add CRUD endpoints;
- Add canvas-project relationship endpoints;
- Validate CanvasData payload;
- Add versioning support;
- Add conflict support for canvas sessions.

## Acceptance Criteria

- User can create canvas session offline;
- User can draw with pen;
- User can change color;
- User can change stroke width;
- User can undo and redo;
- Canvas autosaves locally;
- Canvas is stored as JSON vector data;
- User can reopen a canvas session;
- User can link canvas to multiple projects;
- User can export canvas as PNG;
- Canvas syncs when online.

---

# Phase 10 — Audio Notes and Transcription

## Goal

Implement audio note recording, local storage, compression, upload, transcription job processing, transcription editing, and audio retention preference.

## Deliverables

- Audio recording;
- Audio compression;
- Offline audio storage;
- Audio note creation;
- Audio upload;
- Transcription job;
- Transcription status tracking;
- Transcription text update;
- User choice to keep or delete original audio.

## Frontend Tasks

- Implement MediaRecorder integration;
- Add recording UI;
- Add stop/cancel controls;
- Store audio Blob locally;
- Add basic compression strategy;
- Create note with source `audio`;
- Add transcription status UI;
- Upload audio when online;
- Poll or sync transcription status;
- Display transcription text;
- Allow transcription editing;
- Ask user whether to keep or delete audio after transcription.

## Backend Tasks

- Create `audio` module;
- Create `transcription` module;
- Add audio upload endpoint;
- Add storage service abstraction;
- Add local storage driver;
- Add S3-compatible storage driver placeholder;
- Add `TranscriptionJob` model handling;
- Configure BullMQ queue;
- Add transcription processor;
- Add transcription provider interface;
- Add mock transcription provider for development;
- Update note after transcription completes.

## Acceptance Criteria

- User can record audio offline;
- Audio is saved locally;
- Audio note is created;
- Audio uploads when online;
- Transcription job is created;
- Transcription status is visible;
- Transcribed text updates the note;
- User can edit transcribed text;
- User can choose to keep or delete original audio.

---

# Phase 11 — Dashboard and Alerts

## Goal

Build the final dashboard experience and alert system for loose thoughts, tasks, audio transcription, unsynced data, and conflicts.

## Deliverables

- Dashboard summary;
- Loose thoughts summary;
- Ongoing tasks summary;
- Recent projects;
- Recent canvas sessions;
- Pending sync alerts;
- Conflict alerts;
- Pending transcription alerts.

## Frontend Tasks

- Build dashboard layout;
- Add quick capture input;
- Add audio recording button;
- Add new task button;
- Add new canvas button;
- Add today section;
- Add loose thoughts section;
- Add ongoing tasks section;
- Add recent projects section;
- Add recent canvas sessions section;
- Add alert cards;
- Add navigation shortcuts.

## Backend Tasks

- Optional: create dashboard summary endpoint;
- Or rely on local-first frontend aggregation for MVP.

Recommended MVP approach:

```text
Use local IndexedDB aggregation first.
```

## Acceptance Criteria

- Dashboard gives a clear overview of user state;
- User can quickly capture a thought;
- User can start audio note from dashboard;
- User can see pending sync count;
- User can see conflict count;
- User can see loose thoughts count;
- User can see pending audio transcription count.

---

# Phase 12 — PWA, Testing, Hardening, and MVP Release

## Goal

Prepare the application for MVP release with PWA support, automated tests, performance checks, security hardening, and documentation.

## Deliverables

- PWA installability;
- Service worker configured;
- App manifest;
- Offline shell support;
- Automated tests;
- E2E tests;
- Security review;
- Performance review;
- MVP documentation;
- Release checklist.

## PWA Tasks

- Configure Angular PWA;
- Add manifest icons;
- Add app name and theme color;
- Configure service worker;
- Cache application shell;
- Ensure offline route fallback;
- Validate install prompt;
- Test mobile install behavior.

## Testing Tasks

### Unit tests

Implement tests for:

- Sync conflict detection;
- Versioning helpers;
- Note-to-task conversion;
- Canvas serialization;
- Audio status transitions;
- Local repository methods;
- Backend services.

### Integration tests

Implement tests for:

- Auth flow;
- Project CRUD;
- Note CRUD;
- Task CRUD;
- Canvas session CRUD;
- Sync push;
- Conflict resolution;
- Audio upload;
- Transcription job lifecycle.

### E2E tests with Playwright

Implement flows:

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

## Security Tasks

- Review JWT handling;
- Review refresh token rotation;
- Ensure all queries are scoped by userId;
- Validate file upload types;
- Limit audio size and duration;
- Add request validation;
- Add rate limiting for auth endpoints;
- Add CORS configuration;
- Add secure headers.

## Performance Tasks

- Test large note lists;
- Test many tasks in Kanban;
- Test large canvas sessions;
- Test IndexedDB query performance;
- Test sync queue performance;
- Add pagination or virtual scrolling where needed.

## Documentation Tasks

- Update README;
- Add local setup guide;
- Add environment variables guide;
- Add architecture document;
- Add sync strategy document;
- Add testing guide;
- Add release checklist.

## Acceptance Criteria

- App is installable as PWA;
- App shell works offline;
- Core flows are covered by tests;
- Security basics are implemented;
- Performance is acceptable for MVP usage;
- Documentation supports local development;
- MVP release checklist is complete.

---

# 4. Recommended Implementation Order

The recommended order is:

```text
1. Monorepo setup
2. Shared domain contracts
3. Database schema
4. Auth
5. Frontend shell
6. IndexedDB local database
7. Notes local-first
8. Projects
9. Tasks
10. Kanban
11. Sync engine
12. Versioning
13. Conflict resolution
14. Canvas
15. Audio notes
16. Transcription
17. Dashboard alerts
18. PWA polish
19. Tests
20. MVP stabilization
```

Important recommendation:

> Do not implement AI, smart canvas recognition, goals, sharing, or realtime collaboration before the offline-first MVP is stable.

---

# 5. MVP Epic Breakdown

## Epic 1 — Monorepo Foundation

### User Story

As a developer, I want a well-structured monorepo so that frontend, backend, and shared packages can evolve consistently.

### Tasks

- Initialize pnpm workspace;
- Configure Turborepo;
- Add Angular app;
- Add NestJS app;
- Add shared packages;
- Configure linting;
- Configure formatting;
- Configure typecheck;
- Configure Docker Compose.

### Done When

- All apps build;
- Shared packages import correctly;
- Local infrastructure starts successfully.

---

## Epic 2 — Authentication

### User Story

As a user, I want to create an account and log in so that my personal data is private and associated with my account.

### Tasks

- Implement register;
- Implement login;
- Implement refresh token;
- Implement logout;
- Implement current user;
- Add route guards;
- Add auth interceptor;
- Add token storage.

### Done When

- User can register, log in, refresh session, and log out.

---

## Epic 3 — Local-first Notes

### User Story

As a user, I want to capture a thought quickly, even offline, so that I never lose an idea.

### Tasks

- Create IndexedDB notes table;
- Create note repository;
- Create quick capture UI;
- Create note list;
- Create note editor;
- Add sync status;
- Add loose thoughts view.

### Done When

- User can create, edit, resolve, and archive notes offline.

---

## Epic 4 — Projects

### User Story

As a user, I want to group notes, tasks, and lousas into projects so that I can organize related thoughts.

### Tasks

- Create projects table;
- Create project CRUD;
- Create project UI;
- Add note-project relationship;
- Add multi-project selector.

### Done When

- Notes can be linked to multiple projects.

---

## Epic 5 — Tasks and Kanban

### User Story

As a user, I want to manage tasks in a global Kanban so that I can organize actions even when they do not belong to a project.

### Tasks

- Create task CRUD;
- Create task-project relationship;
- Create note-to-task conversion;
- Create global Kanban;
- Add drag-and-drop;
- Add project Kanban filter.

### Done When

- User can manage tasks globally and by project.

---

## Epic 6 — Sync Engine

### User Story

As a user, I want my offline changes to synchronize when I am online so that my data stays available across devices.

### Tasks

- Create sync operation table;
- Create frontend sync engine;
- Create backend sync endpoints;
- Add retry handling;
- Add idempotency;
- Add sync status UI.

### Done When

- Offline-created notes, projects, and tasks sync successfully.

---

## Epic 7 — Versioning and Conflict Resolution

### User Story

As a user, I want to choose what happens when the same item is changed in two places so that I do not lose important information.

### Tasks

- Add entity versions;
- Detect conflicts;
- Build conflict UI;
- Implement keep local;
- Implement keep server;
- Implement save both.

### Done When

- User can resolve conflicts manually and versions are preserved.

---

## Epic 8 — Canvas Sessions

### User Story

As a user, I want to draw ideas on a lousa and save the session so that I can visually organize my thoughts.

### Tasks

- Create canvas session model;
- Create canvas editor;
- Implement freehand drawing;
- Add color selector;
- Add stroke width selector;
- Add undo/redo;
- Add autosave;
- Store JSON vector data;
- Export PNG;
- Link canvas to projects.

### Done When

- User can create, edit, save, reopen, and export canvas sessions offline.

---

## Epic 9 — Audio Notes

### User Story

As a user, I want to capture notes by audio so that I can record ideas quickly when typing is inconvenient.

### Tasks

- Implement audio recording;
- Store audio locally;
- Compress audio;
- Create audio note;
- Upload audio when online;
- Create transcription job;
- Update note with transcription;
- Allow user to keep/delete original audio.

### Done When

- User can record audio offline and later receive transcription when online.

---

## Epic 10 — Dashboard and Alerts

### User Story

As a user, I want a simple dashboard that shows what is loose, pending, or in progress so that I know where to continue.

### Tasks

- Build dashboard;
- Add loose thoughts count;
- Add pending task count;
- Add pending audio transcription count;
- Add sync/conflict alerts;
- Add recent projects;
- Add recent canvas sessions.

### Done When

- Dashboard clearly shows the user's current organization state.

---

# 6. Release Milestones

## Milestone 1 — Developer Foundation

Includes:

- Monorepo;
- Apps;
- Packages;
- Docker;
- Shared contracts;
- Database schema.

Release outcome:

```text
The project is ready for feature development.
```

---

## Milestone 2 — Personal Notes MVP

Includes:

- Auth;
- Frontend shell;
- IndexedDB;
- Notes;
- Loose thoughts;
- Basic sync operations created locally.

Release outcome:

```text
The user can capture thoughts locally and manage loose notes.
```

---

## Milestone 3 — Organization MVP

Includes:

- Projects;
- Tasks;
- Note-to-task conversion;
- Global Kanban;
- Project filters.

Release outcome:

```text
The user can organize notes and actions into projects and Kanban.
```

---

## Milestone 4 — Offline Sync MVP

Includes:

- Sync engine;
- Backend sync endpoints;
- Versioning;
- Conflict detection;
- Conflict resolution UI.

Release outcome:

```text
The app behaves as an offline-first application with reliable synchronization.
```

---

## Milestone 5 — Visual and Voice Capture MVP

Includes:

- Canvas sessions;
- PNG export;
- Audio recording;
- Audio upload;
- Transcription lifecycle.

Release outcome:

```text
The user can capture thoughts visually and by voice.
```

---

## Milestone 6 — MVP Release Candidate

Includes:

- Dashboard;
- Alerts;
- PWA;
- Testing;
- Security hardening;
- Documentation;
- Bug fixing.

Release outcome:

```text
The MVP is ready for real personal usage and feedback.
```

---

# 7. Engineering Priorities

## Priority 1 — Data Safety

The app must never lose user data.

Implementation implications:

- Local-first writes;
- IndexedDB persistence;
- Sync queue;
- Versioning;
- Conflict resolution.

## Priority 2 — Fast Capture

The user must be able to capture quickly.

Implementation implications:

- Quick note input;
- Minimal required fields;
- Offline support;
- No forced project selection.

## Priority 3 — Simple Organization

The system must support organization without becoming complex.

Implementation implications:

- Loose thoughts;
- Projects;
- Global Kanban;
- Optional relationships;
- Clear dashboard.

## Priority 4 — Reliable Offline Experience

Offline is not a fallback. It is a core feature.

Implementation implications:

- No blocking network calls for core writes;
- Clear sync status;
- Offline-friendly UI;
- Retry mechanism.

## Priority 5 — Controlled Scope

Avoid building too much before the MVP is stable.

Do not include in MVP:

- AI suggestions;
- Smart shape recognition;
- Goals;
- Sharing;
- Realtime collaboration;
- Advanced analytics.

---

# 8. Risk-based Implementation Notes

## Risk 1 — Sync Complexity

Synchronization is the most technically risky part.

Recommendation:

- Start with notes only;
- Validate sync flow;
- Add projects;
- Add tasks;
- Add canvas after sync foundation is stable.

## Risk 2 — Canvas Data Size

Canvas sessions can become large.

Recommendation:

- Store vector JSON;
- Debounce autosave;
- Snapshot carefully;
- Avoid versioning every stroke;
- Compress payloads later if needed.

## Risk 3 — Audio Storage Cost

Audio can consume storage quickly.

Recommendation:

- Limit duration;
- Compress audio;
- Let user delete original;
- Store transcription separately;
- Track storage usage later.

## Risk 4 — UI Complexity

The app can become overwhelming.

Recommendation:

- Keep dashboard simple;
- Hide advanced details;
- Use progressive disclosure;
- Make capture the easiest action.

## Risk 5 — Premature AI

AI can distract from the core product.

Recommendation:

- Prepare architecture for AI later;
- Do not make MVP dependent on AI;
- Use deterministic rules before semantic suggestions.

---

# 9. Recommended First Sprint

## Sprint Goal

Set up the monorepo and establish the technical foundation for shared contracts, backend, frontend, and local infrastructure.

## Sprint Scope

- Initialize repository;
- Configure pnpm workspace;
- Configure Turborepo;
- Create Angular app;
- Create NestJS app;
- Create shared packages;
- Configure TypeScript strict mode;
- Configure Docker Compose;
- Add PostgreSQL and Redis;
- Add Prisma;
- Create initial domain types;
- Create initial Prisma schema draft;
- Add lint, format, typecheck scripts.

## Sprint Deliverables

- Running frontend;
- Running backend;
- Running database;
- Shared package import working;
- Initial database migration running;
- Developer README.

## Sprint Acceptance Criteria

- `pnpm install` works;
- `pnpm docker:up` works;
- `pnpm dev` starts development apps;
- `pnpm build` passes;
- `pnpm lint` passes;
- `pnpm typecheck` passes;
- Prisma migration runs successfully.

---

# 10. Recommended Second Sprint

## Sprint Goal

Implement authentication and the first local-first note capture flow.

## Sprint Scope

- Auth backend;
- Auth frontend;
- Protected routes;
- IndexedDB setup;
- Notes local table;
- Quick capture UI;
- Local note creation;
- Note list;
- Loose thoughts view;
- Sync operation creation locally.

## Sprint Deliverables

- User registration;
- User login;
- App shell;
- Quick note capture;
- Notes stored locally;
- Loose thoughts page;
- Pending sync status.

## Sprint Acceptance Criteria

- User can log in;
- User can create note while offline;
- Note appears immediately;
- Note is persisted in IndexedDB;
- Note has sync status pending;
- A SyncOperation is created.

---

# 11. Recommended Third Sprint

## Sprint Goal

Implement backend note persistence and basic synchronization for notes.

## Sprint Scope

- Note CRUD backend;
- Sync push endpoint for notes;
- Sync pull endpoint for notes;
- Frontend sync engine initial version;
- Online/offline sync trigger;
- Note sync status update.

## Sprint Deliverables

- Notes sync from local to server;
- Server notes pulled to local database;
- Basic sync retry;
- Sync status visible.

## Sprint Acceptance Criteria

- Offline note syncs when online;
- Server stores note;
- Frontend marks note as synced;
- Re-login pulls existing server notes.

---

# 12. Recommended Fourth Sprint

## Sprint Goal

Add projects, note-project relationships, tasks, and basic Kanban.

## Sprint Scope

- Project CRUD;
- Project local-first support;
- Link notes to projects;
- Task CRUD;
- Note-to-task conversion;
- Global Kanban;
- Basic drag-and-drop.

## Sprint Deliverables

- Projects;
- Multi-project notes;
- Tasks without project;
- Note-to-task conversion;
- Global Kanban.

## Sprint Acceptance Criteria

- User can create projects;
- User can link notes to multiple projects;
- User can create task without project;
- User can convert note to task;
- User can move task in Kanban.

---

# 13. Recommended Fifth Sprint

## Sprint Goal

Add versioning and conflict resolution.

## Sprint Scope

- EntityVersion model;
- Version creation;
- Conflict detection;
- Conflict response;
- Conflict UI;
- Keep local;
- Keep server;
- Save both.

## Sprint Deliverables

- Versioning;
- Conflict detection;
- Conflict resolution UI.

## Sprint Acceptance Criteria

- Conflict can be simulated;
- User can see both versions;
- User can resolve conflict;
- Versions are preserved.

---

# 14. Recommended Sixth Sprint

## Sprint Goal

Add canvas sessions.

## Sprint Scope

- Canvas session CRUD;
- Konva editor;
- Freehand drawing;
- Color selector;
- Stroke width selector;
- Undo/redo;
- Autosave;
- JSON vector storage;
- PNG export;
- Project linking.

## Sprint Deliverables

- Working offline canvas;
- Reopen saved canvas;
- Export PNG.

## Sprint Acceptance Criteria

- User can draw offline;
- Canvas autosaves;
- Canvas persists as JSON;
- Canvas can be reopened;
- Canvas can be exported as PNG.

---

# 15. Recommended Seventh Sprint

## Sprint Goal

Add audio notes and transcription lifecycle.

## Sprint Scope

- Audio recording;
- Local audio storage;
- Compression;
- Audio upload;
- Transcription job;
- Transcription status;
- Transcription editing;
- Keep/delete original audio.

## Sprint Deliverables

- Audio note capture;
- Transcription lifecycle;
- Audio retention choice.

## Sprint Acceptance Criteria

- User can record audio offline;
- Audio uploads when online;
- Transcription is processed;
- Note receives transcription text;
- User can delete original audio.

---

# 16. Recommended Eighth Sprint

## Sprint Goal

Polish dashboard, alerts, PWA behavior, and MVP test coverage.

## Sprint Scope

- Dashboard final layout;
- Loose thoughts alerts;
- Pending sync alerts;
- Conflict alerts;
- Pending transcription alerts;
- PWA setup;
- E2E tests;
- Security review;
- Performance review;
- Documentation.

## Sprint Deliverables

- MVP release candidate.

## Sprint Acceptance Criteria

- App is installable;
- Dashboard is useful;
- Alerts are visible;
- Core flows have tests;
- MVP is stable enough for real usage.

---

# 17. MVP Release Checklist

## Product

- [ ] User can capture notes quickly;
- [ ] User can capture audio notes;
- [ ] User can draw in canvas;
- [ ] User can manage tasks in Kanban;
- [ ] User can organize items into projects;
- [ ] User can use the app offline;
- [ ] User can sync when online;
- [ ] User can resolve conflicts;
- [ ] User can export canvas as PNG.

## Engineering

- [ ] Monorepo builds successfully;
- [ ] Typecheck passes;
- [ ] Lint passes;
- [ ] Unit tests pass;
- [ ] Integration tests pass;
- [ ] E2E tests pass;
- [ ] Prisma migrations are stable;
- [ ] Docker Compose works locally;
- [ ] Environment variables documented.

## Security

- [ ] JWT auth implemented;
- [ ] Refresh token rotation implemented;
- [ ] User ownership enforced;
- [ ] File upload validation implemented;
- [ ] Audio limits implemented;
- [ ] CORS configured;
- [ ] Rate limits added to auth endpoints.

## Offline-first

- [ ] IndexedDB stores core entities;
- [ ] Sync operations are created locally;
- [ ] Sync queue retries failed operations;
- [ ] Conflict detection works;
- [ ] Versioning works;
- [ ] User can resolve conflicts.

## PWA

- [ ] Manifest configured;
- [ ] Service worker configured;
- [ ] App shell cached;
- [ ] App installable;
- [ ] Offline shell works.

---

# 18. Post-MVP Roadmap

## V1.1 — Usability Improvements

- Better mobile layout;
- Better quick capture;
- Keyboard shortcuts;
- Better Kanban filters;
- Basic search;
- Canvas thumbnails;
- Storage usage screen.

## V1.2 — Smart Organization Lite

- Rule-based project suggestions;
- Rule-based tag suggestions;
- Duplicate note detection by title/content similarity;
- Suggested note-to-task conversion;
- Explanation bubble for simple suggestions.

## V2 — AI Organization

- Semantic search;
- Embeddings;
- Project suggestions;
- Tag suggestions;
- Note type suggestions;
- Explanation based on project context;
- User organization profile;
- Feedback loop.

## V3 — Smart Canvas

- Smart pen;
- Shape recognition;
- Circle recognition;
- Rectangle recognition;
- Line recognition;
- Arrow recognition;
- Keyboard shortcut mode.

## V4 — Goals

- Create goals;
- Link projects to goals;
- Link tasks to goals;
- Progress tracking;
- Weekly review.

## V5 — Sharing and Collaboration

- Share project;
- Share canvas;
- Read-only links;
- Comments;
- Realtime collaboration;
- Permission model.

---

# 19. Final Recommendation

The Overthinking MVP should be implemented in a disciplined sequence.

The most important foundation is not the canvas, audio, or Kanban. The most important foundation is the **offline-first local data model with synchronization and conflict safety**.

Once that is stable, the other modules become much easier to build safely.

Recommended engineering mantra:

> Local first. Sync later. Never lose data. Keep capture simple.

