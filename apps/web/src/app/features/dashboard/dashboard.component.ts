import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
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
  imports: [DatePipe, RouterLink, CaptureComponent],
  template: `
    <div class="page">
      @if (!isOnline()) {
        <div class="banner banner-offline">
          <span class="material-symbols-outlined" style="font-size:16px">cloud_off</span>
          You're offline — all changes are saved locally
        </div>
      } @else if (syncStatus() === 'error') {
        <div class="banner banner-error">
          <span class="material-symbols-outlined" style="font-size:16px">warning</span>
          Sync error — some changes may not be saved to the cloud
        </div>
      }

      <div class="welcome-block">
        <div class="welcome-title">Good {{ greeting() }}, <span style="color:var(--accent)">{{ (user()?.name ?? 'there').split(' ')[0] }}</span></div>
        <div class="welcome-sub">Here's what's happening today</div>
      </div>

      <app-capture (saved)="refreshAll()" />

      <div class="stat-grid">
        <div class="stat-card" routerLink="/app/inbox">
          <span class="stat-number" style="color:var(--accent)">{{ looseNotesCount() }}</span>
          <span class="stat-label">Loose thoughts</span>
          <span class="material-symbols-outlined stat-bg-icon">lightbulb</span>
        </div>
        <div class="stat-card" routerLink="/app/tasks">
          <span class="stat-number" style="color:var(--green)">{{ doingTasksCount() }}</span>
          <span class="stat-label">Tasks in progress</span>
          <span class="material-symbols-outlined stat-bg-icon">task_alt</span>
        </div>
        <div class="stat-card" routerLink="/app/inbox">
          <span class="stat-number" style="color:var(--purple)">{{ pendingAudioCount() }}</span>
          <span class="stat-label">Pending audio</span>
          <span class="material-symbols-outlined stat-bg-icon">graphic_eq</span>
        </div>
      </div>

      <div class="content-grid">
        <section class="dash-section">
          <div class="section-head">
            <span class="section-title">Today's Tasks</span>
            <a class="btn btn-ghost btn-xs" routerLink="/app/tasks">View all</a>
          </div>
          @if (todayTasks().length === 0) {
            <div class="empty-state" style="padding:20px">
              <span class="material-symbols-outlined empty-icon" style="font-size:28px">celebration</span>
              <span class="empty-text">No tasks due today</span>
            </div>
          } @else {
            <div class="item-list">
              @for (task of todayTasks(); track task.id) {
                <div class="list-row">
                  <span class="priority-dot pd-{{ task.priority }}"></span>
                  <span class="list-name">{{ task.title }}</span>
                  <span class="badge badge-xs status-{{ task.status }}">{{ task.status }}</span>
                </div>
              }
            </div>
          }
        </section>

        <section class="dash-section">
          <div class="section-head">
            <span class="section-title">Loose Thoughts</span>
            <a class="btn btn-ghost btn-xs" routerLink="/app/inbox">View all</a>
          </div>
          @if (recentNotes().length === 0) {
            <div class="empty-state" style="padding:20px">
              <span class="material-symbols-outlined empty-icon" style="font-size:28px">notes</span>
              <span class="empty-text">No loose notes</span>
            </div>
          } @else {
            <div class="item-list">
              @for (note of recentNotes(); track note.id) {
                <div class="list-row">
                  <span class="type-dot td-{{ note.type }}"></span>
                  <div class="note-preview">
                    @if (note.title) { <strong>{{ note.title }}</strong> }
                    <span>{{ note.content.slice(0, 70) }}{{ note.content.length > 70 ? '…' : '' }}</span>
                  </div>
                  <span class="list-time">{{ note.createdAt | date:'h:mm a' }}</span>
                </div>
              }
            </div>
          }
        </section>

        <section class="dash-section">
          <div class="section-head">
            <span class="section-title">Recent Projects</span>
            <a class="btn btn-ghost btn-xs" routerLink="/app/projects">View all</a>
          </div>
          @if (recentProjects().length === 0) {
            <div class="empty-state" style="padding:20px">
              <span class="material-symbols-outlined empty-icon" style="font-size:28px">folder_open</span>
              <span class="empty-text">No projects yet</span>
            </div>
          } @else {
            <div class="item-list">
              @for (project of recentProjects(); track project.id) {
                <a class="list-row list-row-link" [routerLink]="['/app/projects', project.id]">
                  <div class="project-icon-wrap">
                    <span class="material-symbols-outlined" style="font-size:16px;color:var(--accent)">folder_open</span>
                  </div>
                  <div class="project-meta-col">
                    <span class="list-name">{{ project.name }}</span>
                    <span class="list-sub">Updated recently</span>
                  </div>
                  <span class="material-symbols-outlined proj-chevron">chevron_right</span>
                </a>
              }
            </div>
          }
        </section>

        <section class="dash-section">
          <div class="section-head">
            <span class="section-title">Active Canvases</span>
            <a class="btn btn-ghost btn-xs" routerLink="/app/canvas">View all</a>
          </div>
          @if (recentCanvases().length === 0) {
            <div class="empty-state" style="padding:20px">
              <span class="material-symbols-outlined empty-icon" style="font-size:28px">draw</span>
              <span class="empty-text">No canvas sessions</span>
            </div>
          } @else {
            <div class="canvas-mini-grid">
              @for (canvas of recentCanvases(); track canvas.id) {
                <a class="canvas-mini-card card card-hover" [routerLink]="['/app/canvas', canvas.id]">
                  <div class="canvas-mini-thumb">
                    <span class="material-symbols-outlined" style="font-size:20px;opacity:0.18;color:var(--text-2)">draw</span>
                  </div>
                  <span class="canvas-mini-name">{{ canvas.name }}</span>
                </a>
              }
            </div>
          }
        </section>
      </div>
    </div>
  `,
  styles: [`
    .banner {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      border-radius: var(--r-sm);
      margin-bottom: 16px;
      font-size: 13px;
    }

    .banner-offline { background: color-mix(in oklch, var(--text-3) 12%, transparent); color: var(--text-3); }
    .banner-error   { background: color-mix(in oklch, var(--red) 12%, transparent); color: var(--red); }

    .welcome-block {
      margin-bottom: 20px;
    }

    .welcome-title {
      font-size: 26px;
      font-weight: 700;
      line-height: 1.2;
    }

    .welcome-sub {
      font-size: 13.5px;
      color: var(--text-3);
      margin-top: 4px;
    }

    app-capture {
      display: block;
      margin-bottom: 24px;
    }

    .stat-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 12px;
      margin-bottom: 24px;
    }

    .stat-card {
      position: relative;
      overflow: hidden;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--r-md);
      padding: 18px 16px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      cursor: pointer;
      transition: background var(--t), box-shadow var(--t);

      &:hover { background: var(--surface-2); box-shadow: var(--sh-sm); }
    }

    .stat-number {
      font-size: 34px;
      font-weight: 700;
      line-height: 1;
      position: relative;
      z-index: 1;
    }

    .stat-label {
      font-size: 12px;
      color: var(--text-3);
      position: relative;
      z-index: 1;
    }

    .stat-bg-icon {
      position: absolute;
      top: 8px;
      right: 10px;
      font-size: 48px;
      opacity: 0.07;
      color: var(--text);
    }

    .content-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    @media (max-width: 640px) {
      .content-grid { grid-template-columns: 1fr; }
    }

    .dash-section {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--r-md);
      overflow: hidden;
    }

    .section-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 14px;
      border-bottom: 1px solid var(--border);
    }

    .section-title {
      font-size: 13px;
      font-weight: 600;
      color: var(--text-2);
    }

    .item-list { display: flex; flex-direction: column; }

    .list-row {
      display: flex;
      align-items: center;
      gap: 9px;
      padding: 9px 14px;
      border-bottom: 1px solid var(--border);
      transition: background var(--t);

      &:last-child { border-bottom: none; }
      &:hover { background: var(--surface-2); }
    }

    .list-row-link {
      text-decoration: none;
      color: inherit;
      cursor: pointer;

      &:hover .proj-chevron { opacity: 1; }
    }

    .priority-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .pd-urgent { background: var(--red); }
    .pd-high   { background: var(--orange); }
    .pd-medium { background: oklch(0.75 0.13 85); }
    .pd-low    { background: var(--border-2); }

    .type-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .td-note  { background: var(--accent); }
    .td-idea  { background: var(--orange); }
    .td-todo  { background: var(--green); }

    .list-name {
      flex: 1;
      font-size: 13px;
      font-weight: 500;
      color: var(--text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .list-sub { font-size: 11.5px; color: var(--text-3); }
    .list-time { font-size: 11px; color: var(--text-3); white-space: nowrap; }

    .badge-xs {
      font-size: 10px !important;
      padding: 2px 6px !important;
    }

    .status-todo    { background: color-mix(in oklch, var(--accent) 15%, transparent); color: var(--accent); }
    .status-doing   { background: color-mix(in oklch, var(--green) 15%, transparent); color: var(--green); }
    .status-done    { background: color-mix(in oklch, var(--text-3) 12%, transparent); color: var(--text-3); }
    .status-backlog { background: color-mix(in oklch, var(--text-3) 10%, transparent); color: var(--text-3); }
    .status-review  { background: color-mix(in oklch, var(--orange) 15%, transparent); color: var(--orange); }

    .note-preview {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 1px;
      font-size: 12px;
      min-width: 0;
      overflow: hidden;

      strong {
        font-size: 12.5px;
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      span {
        color: var(--text-3);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    .project-icon-wrap {
      width: 32px;
      height: 32px;
      border-radius: var(--r-sm);
      background: color-mix(in oklch, var(--accent) 10%, transparent);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .project-meta-col {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .proj-chevron {
      font-size: 14px;
      color: var(--text-3);
      flex-shrink: 0;
      opacity: 0;
      transition: opacity var(--t);
    }

    .canvas-mini-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      padding: 10px 12px;
    }

    .canvas-mini-card {
      overflow: hidden;
      padding: 0;
      text-decoration: none;
    }

    .canvas-mini-thumb {
      height: 56px;
      background: var(--surface-3);
      background-image: radial-gradient(circle, var(--border) 1px, transparent 1px);
      background-size: 14px 14px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .canvas-mini-name {
      display: block;
      padding: 5px 8px;
      font-size: 11.5px;
      font-weight: 500;
      color: var(--text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  `],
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

  ngOnInit(): void { this.refreshAll(); }

  async refreshAll(): Promise<void> {
    const userId = this.authService.currentUser()?.id ?? 'local';

    const [looseCount, doingCount, pendingAudio] = await Promise.all([
      db.notes.where('status').equals('loose').count(),
      db.tasks.where('status').equals('doing').count(),
      db.notes.where('transcriptionStatus').equals('pending').count(),
    ]);
    this.looseNotesCount.set(looseCount);
    this.doingTasksCount.set(doingCount);
    this.pendingAudioCount.set(pendingAudio);

    const notes = await this.notesRepo.getByStatus(userId, 'loose');
    this.looseNotes.set(notes.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));

    const canvasSessions = await db.canvasSessions.where('userId').equals(userId).toArray();
    if (canvasSessions.length > 0) {
      this.recentCanvases.set(
        canvasSessions.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 4)
      );
    } else {
      this.canvasApi.getAll().subscribe({
        next: (sessions) => this.recentCanvases.set(
          sessions.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 4)
        ),
      });
    }

    this.tasksApi.getAll().subscribe({ next: (tasks) => this.allTasks.set(tasks) });
    this.projectsApi.getAll().subscribe({ next: (projects) => this.allProjects.set(projects) });
  }
}
