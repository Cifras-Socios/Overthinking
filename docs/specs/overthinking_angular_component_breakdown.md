# Overthinking — Angular Component Breakdown

## 1. Purpose

This document defines the Angular frontend structure for implementing the Overthinking UI screens, offline-first behavior, theme system, local storage, synchronization, canvas editor, audio notes, and user settings.

It translates the textual wireframes into Angular routes, feature modules, components, services, repositories, stores, and implementation responsibilities.

---

## 2. Frontend Architecture Goals

The Angular application must support:

- Offline-first usage;
- Local-first writes;
- IndexedDB persistence;
- Synchronization with backend;
- Conflict resolution;
- PWA installability;
- Theme customization;
- Reusable UI components;
- Clear feature boundaries;
- Scalable routing;
- Future AI features without major restructuring.

---

## 3. Recommended Angular Structure

```text
apps/web/src/app/
├── app.config.ts
├── app.routes.ts
├── app.component.ts
│
├── core/
│   ├── auth/
│   ├── config/
│   ├── guards/
│   ├── http/
│   ├── interceptors/
│   ├── layout/
│   ├── services/
│   └── theme/
│
├── shared/
│   ├── components/
│   ├── directives/
│   ├── pipes/
│   ├── ui/
│   └── utils/
│
├── data-access/
│   ├── api-clients/
│   ├── local-db/
│   ├── repositories/
│   ├── sync-engine/
│   └── stores/
│
├── features/
│   ├── public/
│   ├── dashboard/
│   ├── inbox/
│   ├── notes/
│   ├── tasks/
│   ├── kanban/
│   ├── projects/
│   ├── canvas/
│   ├── audio-notes/
│   ├── sync-center/
│   └── settings/
│
└── styles/
    ├── themes/
    ├── tokens.css
    ├── global.css
    └── utilities.css
```

---

## 4. Routing Structure

## 4.1. Root Routes

```ts
export const routes: Routes = [
  {
    path: '',
    loadChildren: () =>
      import('./features/public/public.routes').then(m => m.PUBLIC_ROUTES),
  },
  {
    path: 'app',
    canActivate: [authGuard],
    component: AppShellComponent,
    children: [
      {
        path: 'dashboard',
        loadChildren: () =>
          import('./features/dashboard/dashboard.routes').then(m => m.DASHBOARD_ROUTES),
      },
      {
        path: 'inbox',
        loadChildren: () =>
          import('./features/inbox/inbox.routes').then(m => m.INBOX_ROUTES),
      },
      {
        path: 'notes',
        loadChildren: () =>
          import('./features/notes/notes.routes').then(m => m.NOTES_ROUTES),
      },
      {
        path: 'kanban',
        loadChildren: () =>
          import('./features/kanban/kanban.routes').then(m => m.KANBAN_ROUTES),
      },
      {
        path: 'projects',
        loadChildren: () =>
          import('./features/projects/projects.routes').then(m => m.PROJECTS_ROUTES),
      },
      {
        path: 'canvas',
        loadChildren: () =>
          import('./features/canvas/canvas.routes').then(m => m.CANVAS_ROUTES),
      },
      {
        path: 'sync',
        loadChildren: () =>
          import('./features/sync-center/sync-center.routes').then(m => m.SYNC_CENTER_ROUTES),
      },
      {
        path: 'settings',
        loadChildren: () =>
          import('./features/settings/settings.routes').then(m => m.SETTINGS_ROUTES),
      },
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
```

---

## 4.2. Public Routes

```text
/
/login
/register
/forgot-password
```

Components:

```text
features/public/
├── landing-page/
├── login-page/
├── register-page/
└── forgot-password-page/
```

---

## 4.3. Authenticated Routes

```text
/app/dashboard
/app/inbox
/app/notes/:noteId
/app/kanban
/app/projects
/app/projects/:projectId
/app/canvas
/app/canvas/:canvasSessionId
/app/sync
/app/sync/conflicts/:conflictId
/app/settings
/app/settings/appearance
/app/settings/audio
/app/settings/offline-sync
/app/settings/privacy
```

---

# 5. Core Layer

The `core` layer contains singleton services, app shell, auth infrastructure, global providers, interceptors, guards, and theme handling.

---

## 5.1. Core Auth

```text
core/auth/
├── auth.service.ts
├── auth.store.ts
├── token-storage.service.ts
├── current-user.service.ts
└── models.ts
```

### Responsibilities

- Login;
- Register;
- Logout;
- Refresh token;
- Store tokens;
- Expose current user;
- Restore session;
- Clear session on logout.

### Suggested AuthStore state

```ts
interface AuthState {
  user: CurrentUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error?: string;
}
```

---

## 5.2. Guards

```text
core/guards/
├── auth.guard.ts
├── guest.guard.ts
└── offline-capable.guard.ts
```

### Auth guard

Allows access only if user is authenticated.

### Guest guard

Redirects authenticated users away from login/register.

### Offline capable guard

Optional future guard for screens that can be used with cached local data.

---

## 5.3. HTTP and Interceptors

```text
core/http/
├── api-http-client.service.ts
└── http-error.mapper.ts

core/interceptors/
├── auth-token.interceptor.ts
├── refresh-token.interceptor.ts
├── error.interceptor.ts
└── offline.interceptor.ts
```

### Responsibilities

- Attach access token;
- Refresh token when needed;
- Normalize API errors;
- Detect network failures;
- Avoid blocking local-first flows.

---

## 5.4. Layout

```text
core/layout/
├── app-shell/
│   ├── app-shell.component.ts
│   ├── app-shell.component.html
│   └── app-shell.component.scss
├── topbar/
├── sidebar/
├── bottom-navigation/
└── mobile-fab-menu/
```

### AppShellComponent

Responsible for:

- Desktop shell;
- Mobile shell;
- Sidebar;
- Bottom navigation;
- Topbar;
- Quick capture trigger;
- Sync status indicator;
- Theme shortcut.

---

## 5.5. Theme

```text
core/theme/
├── theme.service.ts
├── theme.store.ts
├── theme-presets.ts
├── theme-token.mapper.ts
└── theme.models.ts
```

### Responsibilities

- Load initial theme before app render;
- Apply CSS variables;
- Persist local theme preferences;
- Sync preferences when online;
- Support light/dark/system mode;
- Support theme presets;
- Support accent color;
- Support density.

### ThemeStore state

```ts
interface ThemeState {
  mode: 'light' | 'dark' | 'system';
  preset: ThemePresetId;
  accentColor?: string;
  density: 'comfortable' | 'compact';
  resolvedMode: 'light' | 'dark';
}
```

---

## 5.6. Global Services

```text
core/services/
├── network-status.service.ts
├── device.service.ts
├── notification.service.ts
├── dialog.service.ts
└── date-time.service.ts
```

### NetworkStatusService

Exposes:

```ts
isOnline$: Observable<boolean>;
connectionState$: Observable<'online' | 'offline'>;
```

---

# 6. Shared Layer

The `shared` layer contains reusable UI components, directives, pipes, and utilities.

---

## 6.1. Shared UI Components

```text
shared/components/
├── empty-state/
├── alert-card/
├── sync-status-badge/
├── entity-status-badge/
├── project-selector/
├── tag-input/
├── confirmation-dialog/
├── page-header/
├── filter-bar/
├── search-input/
├── loading-state/
├── error-state/
├── theme-preview-card/
└── floating-action-menu/
```

---

## 6.2. SyncStatusBadgeComponent

### Inputs

```ts
@Input() status: SyncStatus;
@Input() pendingCount?: number;
@Input() conflictCount?: number;
```

### States

- Synced;
- Saved locally;
- Pending sync;
- Syncing;
- Conflict;
- Sync failed.

---

## 6.3. ProjectSelectorComponent

### Responsibilities

- Select one or more projects;
- Create project inline in future;
- Work offline with locally stored projects.

### Inputs

```ts
@Input() selectedProjectIds: string[];
@Input() multiple = true;
```

### Outputs

```ts
@Output() selectedProjectIdsChange = new EventEmitter<string[]>();
```

---

## 6.4. TagInputComponent

### Responsibilities

- Add tags;
- Remove tags;
- Suggest existing tags in future.

---

## 6.5. ThemePreviewCardComponent

### Responsibilities

- Show mini preview of theme;
- Apply selected theme;
- Indicate current selected theme.

---

# 7. Data Access Layer

The data-access layer is critical because Overthinking is offline-first.

---

## 7.1. Local Database

```text
data-access/local-db/
├── overthinking-db.ts
├── local-db.module.ts
├── local-db-tables.ts
├── local-db-migrations.ts
└── local-db.types.ts
```

### Dexie tables

```ts
export class OverthinkingDb extends Dexie {
  projects!: Table<LocalProject, string>;
  notes!: Table<LocalNote, string>;
  tasks!: Table<LocalTask, string>;
  canvasSessions!: Table<LocalCanvasSession, string>;
  noteProjects!: Table<LocalNoteProject, string>;
  taskProjects!: Table<LocalTaskProject, string>;
  canvasProjects!: Table<LocalCanvasProject, string>;
  syncOperations!: Table<LocalSyncOperation, string>;
  entityVersions!: Table<LocalEntityVersion, string>;
  audioAssets!: Table<LocalAudioAsset, string>;
  userPreferences!: Table<LocalUserPreferences, string>;
}
```

---

## 7.2. Repositories

```text
data-access/repositories/
├── note.repository.ts
├── task.repository.ts
├── project.repository.ts
├── canvas-session.repository.ts
├── audio-asset.repository.ts
├── sync-operation.repository.ts
├── entity-version.repository.ts
└── user-preferences.repository.ts
```

### Repository responsibilities

- Write to IndexedDB first;
- Create sync operation when needed;
- Return observable/queryable data;
- Encapsulate local query logic;
- Avoid direct Dexie usage in components.

---

## 7.3. API Clients

```text
data-access/api-clients/
├── auth-api.client.ts
├── notes-api.client.ts
├── tasks-api.client.ts
├── projects-api.client.ts
├── canvas-api.client.ts
├── audio-api.client.ts
├── transcription-api.client.ts
├── sync-api.client.ts
└── user-preferences-api.client.ts
```

### Rule

Components must not call API clients directly.

Components should use feature services or stores.

---

## 7.4. Stores

```text
data-access/stores/
├── notes.store.ts
├── tasks.store.ts
├── projects.store.ts
├── canvas-sessions.store.ts
├── inbox.store.ts
├── kanban.store.ts
├── sync.store.ts
└── dashboard.store.ts
```

Recommended implementation options:

- Angular signals store;
- ComponentStore;
- RxJS BehaviorSubject-based store.

Recommended for MVP:

```text
Angular signals + repository services
```

---

# 8. Sync Engine

```text
data-access/sync-engine/
├── sync-engine.service.ts
├── sync-queue.processor.ts
├── conflict-detector.service.ts
├── conflict-resolution.service.ts
├── sync-operation.factory.ts
├── sync-retry-policy.ts
└── sync.models.ts
```

## Responsibilities

- Observe network status;
- Process pending operations;
- Pause when offline;
- Resume when online;
- Push operations to backend;
- Pull server changes;
- Mark operations as synced/failed/conflict;
- Update entity sync status;
- Create versions before overwriting;
- Provide sync summary to UI.

## SyncEngineService API

```ts
interface SyncEngineService {
  start(): void;
  stop(): void;
  syncNow(): Promise<void>;
  processPendingOperations(): Promise<void>;
  pullRemoteChanges(): Promise<void>;
}
```

---

# 9. Feature Breakdown

---

# 9.1. Public Feature

```text
features/public/
├── public.routes.ts
├── landing-page/
├── login-page/
├── register-page/
└── forgot-password-page/
```

## Components

### LandingPageComponent

Sections:

- Hero;
- Feature preview;
- Offline-first explanation;
- CTA.

### LoginPageComponent

Responsibilities:

- Login form;
- Validation;
- Auth service integration;
- Error state.

### RegisterPageComponent

Responsibilities:

- Register form;
- Password validation;
- Account creation.

---

# 9.2. Dashboard Feature

```text
features/dashboard/
├── dashboard.routes.ts
├── pages/
│   └── dashboard-page/
├── components/
│   ├── quick-capture-panel/
│   ├── today-summary-card/
│   ├── loose-thoughts-card/
│   ├── ongoing-tasks-card/
│   ├── recent-projects-card/
│   ├── recent-canvas-card/
│   └── dashboard-alerts/
└── services/
    └── dashboard-facade.service.ts
```

## DashboardPageComponent

Uses:

- QuickCapturePanelComponent;
- TodaySummaryCardComponent;
- LooseThoughtsCardComponent;
- OngoingTasksCardComponent;
- RecentProjectsCardComponent;
- RecentCanvasCardComponent;
- DashboardAlertsComponent.

## DashboardFacadeService

Aggregates local data from:

- Notes repository;
- Tasks repository;
- Projects repository;
- Canvas repository;
- Sync store;
- Audio repository.

---

# 9.3. Inbox Feature

```text
features/inbox/
├── inbox.routes.ts
├── pages/
│   └── inbox-page/
├── components/
│   ├── inbox-filter-bar/
│   ├── inbox-item-card/
│   ├── inbox-bulk-actions/
│   └── loose-thoughts-empty-state/
└── services/
    └── inbox-facade.service.ts
```

## InboxPageComponent

Responsibilities:

- Display unclassified items;
- Filter by type;
- Sort by needs attention;
- Trigger classification;
- Trigger note-to-task conversion;
- Trigger archive/resolve actions.

## InboxItemCardComponent

Inputs:

```ts
@Input() item: InboxItem;
```

Outputs:

```ts
@Output() classify = new EventEmitter<InboxItem>();
@Output() convertToTask = new EventEmitter<InboxItem>();
@Output() resolve = new EventEmitter<InboxItem>();
@Output() archive = new EventEmitter<InboxItem>();
```

---

# 9.4. Notes Feature

```text
features/notes/
├── notes.routes.ts
├── pages/
│   └── note-detail-page/
├── components/
│   ├── note-editor/
│   ├── note-metadata-panel/
│   ├── audio-note-player/
│   ├── transcription-editor/
│   └── convert-note-to-task-dialog/
└── services/
    └── notes-facade.service.ts
```

## NoteDetailPageComponent

Responsibilities:

- Load note by route param;
- Edit note content;
- Update metadata;
- Link projects;
- Add tags;
- Convert note to task;
- Resolve/archive/delete.

## NoteEditorComponent

Inputs:

```ts
@Input() title?: string;
@Input() content: string;
```

Outputs:

```ts
@Output() titleChange = new EventEmitter<string>();
@Output() contentChange = new EventEmitter<string>();
@Output() save = new EventEmitter<void>();
```

## ConvertNoteToTaskDialogComponent

Responsibilities:

- Pre-fill task title from note;
- Allow priority/status selection;
- Select projects;
- Choose note behavior after conversion.

---

# 9.5. Projects Feature

```text
features/projects/
├── projects.routes.ts
├── pages/
│   ├── projects-list-page/
│   └── project-detail-page/
├── components/
│   ├── project-card/
│   ├── project-form-dialog/
│   ├── project-overview-tab/
│   ├── project-notes-tab/
│   ├── project-tasks-tab/
│   ├── project-kanban-tab/
│   └── project-canvas-tab/
└── services/
    └── projects-facade.service.ts
```

## ProjectsListPageComponent

Responsibilities:

- List projects;
- Filter by status;
- Search;
- Create project;
- Archive project.

## ProjectDetailPageComponent

Responsibilities:

- Load project;
- Show tabs;
- Display linked notes;
- Display linked tasks;
- Display project Kanban;
- Display linked canvas sessions.

---

# 9.6. Tasks Feature

```text
features/tasks/
├── components/
│   ├── task-card/
│   ├── task-detail-drawer/
│   ├── task-form/
│   └── task-priority-badge/
└── services/
    └── tasks-facade.service.ts
```

The tasks feature may not need its own top-level route in the MVP because tasks are mainly accessed through:

- Dashboard;
- Inbox;
- Kanban;
- Project detail.

---

# 9.7. Kanban Feature

```text
features/kanban/
├── kanban.routes.ts
├── pages/
│   └── kanban-page/
├── components/
│   ├── kanban-board/
│   ├── kanban-column/
│   ├── kanban-task-card/
│   ├── kanban-filter-bar/
│   └── kanban-mobile-list/
└── services/
    └── kanban-facade.service.ts
```

## KanbanPageComponent

Responsibilities:

- Show global Kanban;
- Apply project filter;
- Apply priority/due filters;
- Open task drawer;
- Support drag-and-drop.

## KanbanBoardComponent

Inputs:

```ts
@Input() columns: KanbanColumnViewModel[];
```

Outputs:

```ts
@Output() taskMoved = new EventEmitter<TaskMoveEvent>();
@Output() taskOpened = new EventEmitter<string>();
```

---

# 9.8. Canvas Feature

```text
features/canvas/
├── canvas.routes.ts
├── pages/
│   ├── canvas-sessions-list-page/
│   └── canvas-editor-page/
├── components/
│   ├── canvas-card/
│   ├── canvas-toolbar/
│   ├── canvas-stage/
│   ├── canvas-color-picker/
│   ├── stroke-width-selector/
│   ├── new-canvas-dialog/
│   ├── canvas-projects-panel/
│   └── canvas-export-menu/
├── services/
│   ├── canvas-facade.service.ts
│   ├── canvas-editor.service.ts
│   ├── canvas-serialization.service.ts
│   ├── canvas-autosave.service.ts
│   ├── canvas-export.service.ts
│   └── canvas-history.service.ts
└── models/
    └── canvas-view.models.ts
```

## CanvasEditorPageComponent

Responsibilities:

- Load canvas session;
- Initialize Konva stage;
- Connect toolbar to editor service;
- Trigger autosave;
- Export PNG;
- Link projects;
- Show sync status.

## CanvasToolbarComponent

Inputs:

```ts
@Input() activeTool: CanvasTool;
@Input() strokeColor: string;
@Input() strokeWidth: number;
@Input() canUndo: boolean;
@Input() canRedo: boolean;
```

Outputs:

```ts
@Output() toolChanged = new EventEmitter<CanvasTool>();
@Output() colorChanged = new EventEmitter<string>();
@Output() strokeWidthChanged = new EventEmitter<number>();
@Output() undo = new EventEmitter<void>();
@Output() redo = new EventEmitter<void>();
@Output() exportPng = new EventEmitter<void>();
```

## CanvasStageComponent

Responsibilities:

- Render Konva stage;
- Handle pointer events;
- Emit drawing operations;
- Render CanvasData elements;
- Support responsive canvas size.

---

# 9.9. Audio Notes Feature

```text
features/audio-notes/
├── components/
│   ├── audio-recording-modal/
│   ├── audio-player/
│   ├── transcription-status-badge/
│   └── audio-retention-dialog/
└── services/
    ├── audio-recorder.service.ts
    ├── audio-compression.service.ts
    ├── audio-notes-facade.service.ts
    └── transcription-status.service.ts
```

## AudioRecorderService

Responsibilities:

- Start MediaRecorder;
- Stop recording;
- Cancel recording;
- Return audio Blob;
- Track duration;
- Handle permission errors.

## AudioRecordingModalComponent

States:

- Permission request;
- Recording;
- Recording completed;
- Saved locally;
- Uploading;
- Transcribing;
- Failed.

---

# 9.10. Sync Center Feature

```text
features/sync-center/
├── sync-center.routes.ts
├── pages/
│   ├── sync-center-page/
│   └── conflict-resolution-page/
├── components/
│   ├── sync-summary-cards/
│   ├── sync-operation-list/
│   ├── sync-operation-card/
│   ├── conflict-card/
│   └── conflict-comparison/
└── services/
    └── sync-center-facade.service.ts
```

## SyncCenterPageComponent

Responsibilities:

- Show sync state;
- Show pending operations;
- Show conflicts;
- Show failed operations;
- Retry failed operations;
- Open conflict resolution.

## ConflictResolutionPageComponent

Responsibilities:

- Load conflict;
- Show local version;
- Show server version;
- Keep local;
- Keep server;
- Save both.

---

# 9.11. Settings Feature

```text
features/settings/
├── settings.routes.ts
├── pages/
│   ├── settings-page/
│   ├── appearance-settings-page/
│   ├── audio-settings-page/
│   ├── offline-sync-settings-page/
│   ├── privacy-settings-page/
│   └── data-management-page/
├── components/
│   ├── settings-nav/
│   ├── theme-mode-selector/
│   ├── theme-preset-grid/
│   ├── accent-color-picker/
│   ├── density-selector/
│   ├── audio-retention-selector/
│   └── local-storage-summary/
└── services/
    └── settings-facade.service.ts
```

## AppearanceSettingsPageComponent

Responsibilities:

- Select light/dark/system;
- Select theme preset;
- Select accent color;
- Select density;
- Show live preview;
- Persist locally;
- Sync preference later.

---

# 10. Component Implementation Details

---

## 10.1. PageHeaderComponent

Used in most pages.

Inputs:

```ts
@Input() title: string;
@Input() description?: string;
@Input() syncStatus?: SyncStatus;
```

Content projection:

```html
<ng-content select="[page-actions]"></ng-content>
```

---

## 10.2. EmptyStateComponent

Inputs:

```ts
@Input() title: string;
@Input() description?: string;
@Input() actionLabel?: string;
```

Outputs:

```ts
@Output() action = new EventEmitter<void>();
```

---

## 10.3. AlertCardComponent

Inputs:

```ts
@Input() title: string;
@Input() description?: string;
@Input() severity: 'info' | 'success' | 'warning' | 'danger';
@Input() actionLabel?: string;
```

---

## 10.4. ConfirmationDialogComponent

Inputs:

```ts
interface ConfirmationDialogData {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  intent?: 'default' | 'danger';
}
```

---

# 11. State and Data Flow Patterns

## 11.1. Local-first write flow

```text
Component action
↓
Feature facade
↓
Repository local write
↓
SyncOperation created
↓
Store refreshes local data
↓
UI updates immediately
↓
SyncEngine attempts remote sync when online
```

## 11.2. Component responsibility rule

Components should:

- Render UI;
- Emit user actions;
- Hold minimal local UI state;
- Avoid business logic;
- Avoid direct API calls;
- Avoid direct IndexedDB calls.

Facades should:

- Coordinate repositories;
- Call domain operations;
- Trigger sync operations;
- Prepare view models.

Repositories should:

- Read/write local database;
- Create sync operations when needed;
- Encapsulate query logic.

Sync engine should:

- Handle remote communication;
- Resolve sync statuses;
- Detect conflicts;
- Update local state.

---

# 12. Feature Facade Examples

## 12.1. NotesFacadeService

```ts
interface NotesFacadeService {
  getNote(noteId: string): Observable<NoteViewModel | null>;
  createNote(input: CreateNoteInput): Promise<string>;
  updateNote(noteId: string, input: UpdateNoteInput): Promise<void>;
  archiveNote(noteId: string): Promise<void>;
  resolveNote(noteId: string): Promise<void>;
  convertToTask(noteId: string, input: ConvertNoteToTaskInput): Promise<string>;
  linkProjects(noteId: string, projectIds: string[]): Promise<void>;
}
```

---

## 12.2. KanbanFacadeService

```ts
interface KanbanFacadeService {
  getBoard(filter: KanbanFilter): Observable<KanbanBoardViewModel>;
  moveTask(event: TaskMoveEvent): Promise<void>;
  createTask(input: CreateTaskInput): Promise<string>;
  openTask(taskId: string): void;
}
```

---

## 12.3. CanvasFacadeService

```ts
interface CanvasFacadeService {
  getSessions(): Observable<CanvasSessionCardViewModel[]>;
  getSession(sessionId: string): Observable<CanvasSessionViewModel | null>;
  createSession(input: CreateCanvasSessionInput): Promise<string>;
  updateSessionData(sessionId: string, data: CanvasData): Promise<void>;
  linkProjects(sessionId: string, projectIds: string[]): Promise<void>;
  exportAsPng(sessionId: string): Promise<void>;
}
```

---

## 12.4. SettingsFacadeService

```ts
interface SettingsFacadeService {
  getPreferences(): Observable<UserPreferences>;
  updateTheme(input: UpdateThemePreferenceInput): Promise<void>;
  updateAudioSettings(input: UpdateAudioSettingsInput): Promise<void>;
  updateSyncSettings(input: UpdateSyncSettingsInput): Promise<void>;
}
```

---

# 13. Theme Implementation

## 13.1. Theme files

```text
styles/themes/
├── calm-mind.theme.ts
├── deep-focus.theme.ts
├── paper-desk.theme.ts
├── midnight-board.theme.ts
└── amazon-breeze.theme.ts
```

## 13.2. Theme application flow

```text
App starts
↓
ThemeService loads local preferences
↓
ThemeService resolves theme mode
↓
ThemeService applies CSS variables
↓
Application renders with correct theme
```

## 13.3. CSS variable usage

Component styles must use tokens:

```css
.card {
  background: var(--ot-surface);
  color: var(--ot-text);
  border: 1px solid var(--ot-border);
  border-radius: var(--ot-radius-lg);
}
```

Do not hardcode theme colors inside components.

---

# 14. PWA Considerations

## Required services

```text
core/services/pwa-update.service.ts
core/services/install-prompt.service.ts
```

## Responsibilities

- Detect available app update;
- Prompt user to refresh;
- Detect install prompt;
- Show install app action;
- Ensure shell works offline.

---

# 15. Testing Breakdown

## 15.1. Component Tests

Required for:

- QuickCaptureBarComponent;
- NoteEditorComponent;
- ProjectSelectorComponent;
- KanbanBoardComponent;
- CanvasToolbarComponent;
- SyncStatusBadgeComponent;
- ThemePreviewCardComponent;
- ConflictComparisonComponent.

## 15.2. Service Tests

Required for:

- NotesFacadeService;
- TaskRepository;
- SyncEngineService;
- ConflictResolutionService;
- ThemeService;
- AudioRecorderService;
- CanvasSerializationService.

## 15.3. E2E Tests

Required flows:

- Login;
- Create note offline;
- Review loose thoughts;
- Convert note to task;
- Create project;
- Move task in Kanban;
- Create canvas;
- Draw and save canvas;
- Apply theme;
- Record audio note;
- Resolve conflict.

---

# 16. Recommended Implementation Order

```text
1. Core app shell
2. Auth pages and auth infrastructure
3. Theme service and basic tokens
4. Local database setup
5. Quick capture bar
6. Notes repository and notes facade
7. Dashboard skeleton
8. Inbox screen
9. Note detail screen
10. Projects feature
11. Tasks feature
12. Kanban feature
13. Sync engine initial version
14. Sync center
15. Conflict resolution UI
16. Canvas sessions list
17. Canvas editor
18. Audio recording modal
19. Settings screens
20. Theme settings screen
21. Dashboard final polish
22. PWA behavior
23. Test coverage
```

---

# 17. MVP Angular Definition of Done

The Angular frontend MVP is complete when:

- App shell works on desktop and mobile;
- User can register and login;
- User can use quick capture;
- Notes are saved locally first;
- Inbox displays loose thoughts;
- Notes can be edited and converted to tasks;
- Projects can be created and linked;
- Tasks can be managed in global Kanban;
- Canvas sessions can be created and edited;
- Canvas autosaves locally;
- Audio notes can be recorded;
- Sync status is visible;
- Conflicts can be reviewed and resolved;
- Themes can be applied and persisted locally;
- PWA shell works offline;
- Core components and services have tests.

---

# 18. Final Recommendation

Build the Angular application around three foundational ideas:

```text
1. Feature facades coordinate behavior.
2. Repositories write locally first.
3. Components stay simple and render state.
```

This structure keeps Overthinking scalable, testable, and aligned with its offline-first product promise.

