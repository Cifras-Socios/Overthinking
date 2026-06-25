import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { toSignal } from '@angular/core/rxjs-interop';
import { from } from 'rxjs';
import type { Note, Task, Project, CanvasSession } from '@overthinking/domain';
import { NotesRepository } from '../../data-access/repositories/notes.repository';
import { TasksApiService } from '../../data-access/api-clients/tasks-api.service';
import { ProjectsApiService } from '../../data-access/api-clients/projects-api.service';
import { CanvasApiService } from '../../data-access/api-clients/canvas-api.service';
import { SyncEngineService } from '../../data-access/sync-engine/sync-engine.service';
import { AuthService } from '../../core/auth/auth.service';
import { CaptureComponent } from '../capture/capture.component';
import { db } from '../../data-access/local-db/db';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    CaptureComponent,
  ],
  template: `
    <div class="dashboard-container">
      <!-- Offline/Sync Banner -->
      @if (!isOnline()) {
        <div class="sync-banner offline">
          <mat-icon>cloud_off</mat-icon>
          <span>You're offline — all changes are saved locally</span>
        </div>
      } @else if (syncStatus() === 'error') {
        <div class="sync-banner error">
          <mat-icon>warning</mat-icon>
          <span>Sync error — some changes may not be saved to the cloud</span>
        </div>
      }

      <!-- Welcome -->
      <div class="welcome-section">
        <h1 class="welcome-title">
          Good {{ greeting() }},
          <span class="user-name">{{ (user()?.name ?? 'there').split(' ')[0] }}</span>
        </h1>
        <p class="welcome-sub">Here's what's happening today</p>
      </div>

      <!-- Quick Capture (full-width inline bar, first element) -->
      <app-capture (saved)="refreshAll()" />

      <!-- Summary Cards -->
      <div class="summary-cards">
        <!-- Card 1: Loose thoughts -->
        <div class="stat-card" routerLink="/app/inbox">
          <div class="stat-bg-icon">
            <mat-icon style="color: var(--ot-primary); font-size: 56px; width: 56px; height: 56px; opacity: 0.12;">lightbulb</mat-icon>
          </div>
          <span class="stat-number" style="color: var(--ot-primary);">{{ looseNotesCount() }}</span>
          <span class="stat-label">Loose thoughts</span>
        </div>

        <!-- Card 2: Tasks in progress -->
        <div class="stat-card" routerLink="/app/tasks">
          <div class="stat-bg-icon">
            <mat-icon style="color: var(--ot-tertiary); font-size: 56px; width: 56px; height: 56px; opacity: 0.12;">task_alt</mat-icon>
          </div>
          <span class="stat-number" style="color: var(--ot-tertiary);">{{ doingTasksCount() }}</span>
          <span class="stat-label">Tasks in progress</span>
        </div>

        <!-- Card 3: Pending audio -->
        <div class="stat-card" routerLink="/app/inbox">
          <div class="stat-bg-icon">
            <mat-icon style="color: #cba6f7; font-size: 56px; width: 56px; height: 56px; opacity: 0.12;">graphic_eq</mat-icon>
          </div>
          <span class="stat-number">{{ pendingAudioCount() }}</span>
          <span class="stat-label">Pending audio</span>
        </div>
      </div>

      <div class="content-grid">
        <!-- Today's Tasks -->
        <section class="section">
          <div class="section-header">
            <h2>Today's Tasks</h2>
            <a mat-button routerLink="/app/tasks">View All</a>
          </div>
          @if (todayTasks().length === 0) {
            <div class="empty-section">
              <mat-icon>celebration</mat-icon>
              <p>No tasks due today</p>
            </div>
          } @else {
            <div class="task-list">
              @for (task of todayTasks(); track task.id) {
                <div class="task-row">
                  <span class="priority-dot priority-{{ task.priority }}"></span>
                  <span class="task-name">{{ task.title }}</span>
                  <span class="status-badge status-{{ task.status }}">{{ task.status }}</span>
                </div>
              }
            </div>
          }
        </section>

        <!-- Loose Thoughts -->
        <section class="section">
          <div class="section-header">
            <h2>Loose Thoughts</h2>
            <a mat-button routerLink="/app/inbox">View All</a>
          </div>
          @if (recentNotes().length === 0) {
            <div class="empty-section">
              <mat-icon>notes</mat-icon>
              <p>No loose notes</p>
            </div>
          } @else {
            <div class="notes-list">
              @for (note of recentNotes(); track note.id) {
                <div class="note-row">
                  <span class="type-dot type-{{ note.type }}"></span>
                  <div class="note-content">
                    @if (note.title) {
                      <strong>{{ note.title }}</strong>
                    }
                    <span>{{ note.content.slice(0, 80) }}{{ note.content.length > 80 ? '...' : '' }}</span>
                  </div>
                  <span class="note-date">{{ note.createdAt | date:'h:mm a' }}</span>
                </div>
              }
            </div>
          }
        </section>

        <!-- Recent Projects -->
        <section class="section">
          <div class="section-header">
            <h2>Recent Projects</h2>
            <a mat-button routerLink="/app/projects">View all</a>
          </div>
          @if (recentProjects().length === 0) {
            <div class="empty-section">
              <mat-icon>folder_open</mat-icon>
              <p>No projects yet</p>
            </div>
          } @else {
            <div class="projects-list">
              @for (project of recentProjects(); track project.id) {
                <div class="project-row" [routerLink]="['/app/projects', project.id]">
                  <div class="project-folder-icon">
                    <mat-icon style="color: var(--ot-primary);">folder_open</mat-icon>
                  </div>
                  <div class="project-info">
                    <span class="project-name">{{ project.name }}</span>
                    <span class="project-updated">Updated recently</span>
                  </div>
                  <mat-icon class="project-chevron">chevron_right</mat-icon>
                </div>
              }
            </div>
          }
        </section>

        <!-- Active Canvases -->
        <section class="section">
          <div class="section-header">
            <h2>Active canvases</h2>
            <a mat-button routerLink="/app/canvas">View all</a>
          </div>
          @if (recentCanvases().length === 0) {
            <div class="empty-section">
              <mat-icon>draw</mat-icon>
              <p>No canvas sessions</p>
            </div>
          } @else {
            <div class="canvas-grid">
              @for (canvas of recentCanvases(); track canvas.id) {
                <div class="canvas-thumb" [routerLink]="['/app/canvas', canvas.id]">
                  <div class="canvas-preview">
                    <mat-icon>draw</mat-icon>
                  </div>
                  <div class="canvas-footer">
                    <span class="canvas-name">{{ canvas.name }}</span>
                    <mat-icon class="canvas-draw-icon" style="color: var(--ot-primary); font-size: 16px; width: 16px; height: 16px;">draw</mat-icon>
                  </div>
                </div>
              }
            </div>
          }
        </section>
      </div>
    </div>
  `,
  styles: [
    `
    .dashboard-container {
      max-width: 1100px;
      margin: 0 auto;
      color: var(--ot-on-surface);
      font-family: var(--ot-font);
    }

    .sync-banner {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 16px;
      border-radius: 8px;
      margin-bottom: 20px;
      font-size: 13px;
    }

    .sync-banner.offline { background: rgba(107, 114, 128, 0.2); color: #9ca3af; }
    .sync-banner.error { background: rgba(239, 68, 68, 0.1); color: #f87171; }

    .welcome-section { margin-bottom: 24px; }

    .welcome-title {
      margin: 0 0 4px;
      font-size: 30px;
      font-weight: 700;
    }

    .user-name { color: var(--ot-primary); }

    .welcome-sub {
      margin: 0;
      opacity: 0.6;
      font-size: 14px;
    }

    app-capture {
      display: block;
      margin-bottom: 32px;
    }

    /* Stat cards */
    .summary-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 16px;
      margin-bottom: 32px;
    }

    .stat-card {
      position: relative;
      overflow: hidden;
      background: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 12px;
      padding: 20px;
      height: 128px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      cursor: pointer;
      transition: background 0.2s;
    }

    .stat-card:hover { background: var(--ot-surface-container-high); }

    .stat-bg-icon {
      position: absolute;
      top: 0;
      right: 0;
      padding: 12px;
    }

    .stat-number {
      font-size: 36px;
      font-weight: 700;
      line-height: 1;
      position: relative;
      z-index: 1;
    }

    .stat-label {
      font-size: 13px;
      opacity: 0.6;
      position: relative;
      z-index: 1;
    }

    .content-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
    }

    @media (max-width: 768px) {
      .content-grid { grid-template-columns: 1fr; }
    }

    .section {
      background: transparent;
      border: 0;
      border-radius: 12px;
      padding: 0;
    }

    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }

    .section-header h2 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
    }

    .empty-section {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 24px;
      opacity: 0.3;
      gap: 8px;
      font-size: 13px;
    }

    .task-list, .notes-list, .projects-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .task-row, .note-row, .project-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px;
      border-radius: 6px;
      background: var(--ot-surface-container-lowest);
      border: 1px solid var(--ot-outline-variant);
    }

    .project-row { cursor: pointer; transition: background 0.2s; }
    .project-row:hover { background: var(--ot-surface-container); }
    .project-row:hover .project-chevron { opacity: 1; }

    .project-folder-icon {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      background: rgba(167, 139, 250, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .project-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .project-name { font-size: 13px; font-weight: 500; }
    .project-updated { font-size: 11px; opacity: 0.5; }

    .project-chevron {
      opacity: 0;
      transition: opacity 0.2s;
      color: var(--ot-on-surface-variant);
    }

    .priority-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .priority-dot.priority-urgent { background: #ef4444; }
    .priority-dot.priority-high { background: #f97316; }
    .priority-dot.priority-medium { background: #eab308; }
    .priority-dot.priority-low { background: #6b7280; }

    .task-name { flex: 1; font-size: 13px; }

    .type-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .type-dot.type-note { background: #818cf8; }
    .type-dot.type-idea { background: #fbbf24; }
    .type-dot.type-todo { background: #4ade80; }

    .note-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 1px;
      font-size: 12px;
      overflow: hidden;
    }

    .note-date {
      font-size: 10px;
      opacity: 0.4;
      white-space: nowrap;
    }

    .status-badge {
      font-size: 10px;
      font-weight: 600;
      padding: 2px 6px;
      border-radius: 8px;
      text-transform: uppercase;
    }

    .status-todo { background: rgba(99, 102, 241, 0.2); color: #818cf8; }
    .status-doing { background: rgba(34, 197, 94, 0.2); color: #4ade80; }
    .status-done { background: rgba(107, 114, 128, 0.15); color: #9ca3af; }
    .status-backlog { background: rgba(107, 114, 128, 0.2); color: #9ca3af; }
    .status-review { background: rgba(249, 115, 22, 0.2); color: #fb923c; }
    .status-active { background: rgba(34, 197, 94, 0.2); color: #4ade80; }
    .status-paused { background: rgba(234, 179, 8, 0.2); color: #fbbf24; }
    .status-completed { background: rgba(99, 102, 241, 0.2); color: #818cf8; }

    /* Canvas grid */
    .canvas-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .canvas-thumb {
      background: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 8px;
      overflow: hidden;
      cursor: pointer;
      transition: background 0.2s;
      aspect-ratio: 4/3;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      position: relative;
    }

    .canvas-thumb:hover { background: var(--ot-surface-container-high); }

    .canvas-preview {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0.08;
    }

    .canvas-preview mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
    }

    .canvas-footer {
      position: relative;
      z-index: 1;
      padding: 8px 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: linear-gradient(to top, rgba(0,0,0,0.4), transparent);
    }

    .canvas-name {
      font-size: 12px;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  `,
  ],
})
export class DashboardComponent implements OnInit {
  private readonly notesRepo = inject(NotesRepository);
  private readonly tasksApi = inject(TasksApiService);
  private readonly projectsApi = inject(ProjectsApiService);
  private readonly canvasApi = inject(CanvasApiService);
  private readonly syncEngine = inject(SyncEngineService);
  private readonly authService = inject(AuthService);

  readonly user = this.authService.currentUser;
  readonly isOnline = toSignal(this.syncEngine.onlineStatus$, { initialValue: navigator.onLine });
  readonly syncStatus = toSignal(this.syncEngine.syncStatus$, { initialValue: 'idle' as const });

  readonly looseNotes = signal<Note[]>([]);
  readonly allTasks = signal<Task[]>([]);
  readonly allProjects = signal<Project[]>([]);
  readonly recentCanvases = signal<CanvasSession[]>([]);

  // Stat card counts from Dexie
  readonly looseNotesCount = signal(0);
  readonly doingTasksCount = signal(0);
  readonly pendingAudioCount = signal(0);

  readonly todayTasks = () => {
    const today = new Date();
    return this.allTasks()
      .filter((t) => {
        if (!t.dueDate) return false;
        const due = new Date(t.dueDate);
        return (
          due.getFullYear() === today.getFullYear() &&
          due.getMonth() === today.getMonth() &&
          due.getDate() === today.getDate() &&
          t.status !== 'done'
        );
      })
      .sort((a, b) => {
        const order: Record<string, number> = { urgent: 0, high: 1, medium: 2, low: 3 };
        return (order[a.priority] ?? 3) - (order[b.priority] ?? 3);
      });
  };

  readonly recentNotes = () => this.looseNotes().slice(0, 5);
  readonly recentProjects = () => this.allProjects().slice(0, 3);

  greeting(): string {
    const h = new Date().getHours();
    if (h < 12) return 'morning';
    if (h < 18) return 'afternoon';
    return 'evening';
  }

  ngOnInit(): void {
    this.refreshAll();
  }

  async refreshAll(): Promise<void> {
    const userId = this.authService.currentUser()?.id ?? 'local';

    // Stat card counts from Dexie
    const [looseCount, doingCount, pendingAudio] = await Promise.all([
      db.notes.where('status').equals('loose').count(),
      db.tasks.where('status').equals('doing').count(),
      db.notes.where('transcriptionStatus').equals('pending').count(),
    ]);
    this.looseNotesCount.set(looseCount);
    this.doingTasksCount.set(doingCount);
    this.pendingAudioCount.set(pendingAudio);

    // Load loose notes for the section list
    const notes = await this.notesRepo.getByStatus(userId, 'loose');
    this.looseNotes.set(
      notes.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    );

    // Load canvas sessions from Dexie, fallback to API
    const canvasSessions = await db.canvasSessions
      .where('userId')
      .equals(userId)
      .toArray();

    if (canvasSessions.length > 0) {
      const sorted = canvasSessions
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, 4);
      this.recentCanvases.set(sorted);
    } else {
      // Fallback to API
      this.canvasApi.getAll().subscribe({
        next: (sessions) => {
          const sorted = sessions
            .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
            .slice(0, 4);
          this.recentCanvases.set(sorted);
        },
      });
    }

    // Load from API (graceful fallback)
    this.tasksApi.getAll().subscribe({
      next: (tasks) => this.allTasks.set(tasks),
    });

    this.projectsApi.getAll().subscribe({
      next: (projects) => this.allProjects.set(projects),
    });
  }
}
