import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/landing/landing.component').then(
        (m) => m.LandingComponent,
      ),
  },
  {
    path: 'auth/login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then(
        (m) => m.LoginComponent,
      ),
  },
  {
    path: 'auth/register',
    loadComponent: () =>
      import('./features/auth/register/register.component').then(
        (m) => m.RegisterComponent,
      ),
  },
  {
    path: 'checkout',
    loadComponent: () =>
      import('./features/checkout/checkout.component').then(
        (m) => m.CheckoutComponent,
      ),
  },
  {
    path: 'app',
    loadComponent: () =>
      import('./core/layout/shell.component').then((m) => m.ShellComponent),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(
            (m) => m.DashboardComponent,
          ),
      },
      {
        path: 'inbox',
        loadComponent: () =>
          import('./features/notes/inbox/inbox.component').then(
            (m) => m.InboxComponent,
          ),
      },
      {
        path: 'projects',
        loadComponent: () =>
          import(
            './features/projects/projects-list/projects-list.component'
          ).then((m) => m.ProjectsListComponent),
      },
      {
        path: 'projects/:id',
        loadComponent: () =>
          import(
            './features/projects/project-detail/project-detail.component'
          ).then((m) => m.ProjectDetailComponent),
      },
      {
        path: 'tasks',
        loadComponent: () =>
          import('./features/tasks/tasks.component').then(
            (m) => m.TasksComponent,
          ),
      },
      {
        path: 'kanban',
        loadComponent: () =>
          import('./features/kanban/kanban.component').then(
            (m) => m.KanbanComponent,
          ),
      },
      {
        path: 'canvas',
        loadComponent: () =>
          import('./features/canvas/canvas-list/canvas-list.component').then(
            (m) => m.CanvasListComponent,
          ),
      },
      {
        path: 'canvas/:id',
        loadComponent: () =>
          import(
            './features/canvas/canvas-editor/canvas-editor.component'
          ).then((m) => m.CanvasEditorComponent),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/settings/settings.component').then(
            (m) => m.SettingsComponent,
          ),
      },
      {
        path: 'settings/appearance',
        loadComponent: () =>
          import('./features/settings/appearance/appearance-settings.component').then(
            (m) => m.AppearanceSettingsComponent,
          ),
        canActivate: [authGuard],
      },
      {
        path: 'settings/audio',
        loadComponent: () =>
          import('./features/settings/audio/audio-settings.component').then(
            (m) => m.AudioSettingsComponent,
          ),
        canActivate: [authGuard],
      },
      {
        path: 'sync',
        loadComponent: () =>
          import('./features/sync/sync-center/sync-center.component').then(
            (m) => m.SyncCenterComponent,
          ),
        canActivate: [authGuard],
      },
      {
        path: 'archive',
        loadComponent: () =>
          import('./features/archive/archive.component').then(
            (m) => m.ArchiveComponent,
          ),
        canActivate: [authGuard],
      },
      {
        path: 'search',
        loadComponent: () =>
          import('./features/search/search.component').then(
            (m) => m.SearchComponent,
          ),
        canActivate: [authGuard],
      },
      {
        path: 'insights',
        loadComponent: () =>
          import('./features/insights/insights.component').then(
            (m) => m.InsightsComponent,
          ),
        canActivate: [authGuard],
      },
    ],
  },
];
