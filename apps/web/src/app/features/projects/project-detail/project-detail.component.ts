import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
  computed,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import type { Project, Note, Task, CanvasSession } from '@overthinking/domain';
import { ProjectsApiService } from '../../../data-access/api-clients/projects-api.service';
import { NotesApiService } from '../../../data-access/api-clients/notes-api.service';
import { TasksApiService } from '../../../data-access/api-clients/tasks-api.service';
import { CanvasApiService } from '../../../data-access/api-clients/canvas-api.service';
import { AuthService } from '../../../core/auth/auth.service';
import { db } from '../../../data-access/local-db/db';

type TabId = 'overview' | 'notes' | 'tasks' | 'kanban' | 'canvas';

const KANBAN_COLS = [
  { status: 'backlog', label: 'Backlog' },
  { status: 'todo', label: 'To Do' },
  { status: 'doing', label: 'Doing' },
  { status: 'review', label: 'Review' },
  { status: 'done', label: 'Done' },
];

@Component({
  selector: 'app-project-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, FormsModule, RouterLink],
  template: `
    <div class="proj-wrap">
      @if (loading()) {
        <div class="loading-center">
          <span class="material-symbols-outlined" style="font-size:36px;color:var(--text-3);animation:spin 1s linear infinite">progress_activity</span>
        </div>
      } @else if (project()) {
        <!-- Header -->
        <div class="proj-header">
          <div class="proj-color-bar" [style.background]="project()!.color ?? 'var(--accent)'"></div>
          <div class="proj-header-body">
            <div class="proj-name-row">
              <h1 class="proj-name">{{ project()!.name }}</h1>
              <span class="badge-status badge-{{ project()!.status }}">
                <span class="status-dot" [style.background]="getStatusColor(project()!.status)"></span>
                {{ project()!.status }}
              </span>
            </div>
            @if (project()!.description) {
              <p class="proj-desc">{{ project()!.description }}</p>
            }
            <div class="proj-status-row">
              <label class="field-label" style="margin:0 8px 0 0">Status</label>
              <select class="input select" style="width:160px" [(ngModel)]="selectedStatus" (ngModelChange)="updateStatus($event)">
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Tabs -->
        <div class="tabs" style="margin-bottom:0">
          <button class="tab-btn" [class.active]="tab() === 'overview'" (click)="tab.set('overview')">Overview</button>
          <button class="tab-btn" [class.active]="tab() === 'notes'" (click)="tab.set('notes')">Notes <span class="tab-count">{{ notes().length }}</span></button>
          <button class="tab-btn" [class.active]="tab() === 'tasks'" (click)="tab.set('tasks')">Tasks <span class="tab-count">{{ tasks().length }}</span></button>
          <button class="tab-btn" [class.active]="tab() === 'kanban'" (click)="tab.set('kanban')">Kanban</button>
          <button class="tab-btn" [class.active]="tab() === 'canvas'" (click)="tab.set('canvas')">Canvas <span class="tab-count">{{ canvasSessions().length }}</span></button>
        </div>
        <div class="tab-body card" style="border-radius:0 0 var(--r-md) var(--r-md);border-top:none;padding:20px">

          @switch (tab()) {

            @case ('overview') {
              <div class="bento-grid">
                <div class="bento-card">
                  <span class="material-symbols-outlined" style="font-size:20px;color:var(--accent)">sticky_note_2</span>
                  <div class="bento-num">{{ notes().length }}</div>
                  <div class="bento-lbl">Notes</div>
                </div>
                <div class="bento-card">
                  <span class="material-symbols-outlined" style="font-size:20px;color:var(--accent)">task_alt</span>
                  <div class="bento-num">{{ tasks().length }}</div>
                  <div class="bento-lbl">Tasks</div>
                </div>
                <div class="bento-card">
                  <span class="material-symbols-outlined" style="font-size:20px;color:var(--accent)">draw</span>
                  <div class="bento-num">{{ canvasSessions().length }}</div>
                  <div class="bento-lbl">Canvas</div>
                </div>
              </div>

              <div class="quick-actions">
                <button class="btn btn-primary" (click)="createNote()">
                  <span class="material-symbols-outlined" style="font-size:16px">add</span>
                  New Note
                </button>
                <button class="btn btn-secondary" (click)="createTask()">
                  <span class="material-symbols-outlined" style="font-size:16px">add_task</span>
                  New Task
                </button>
              </div>

              @if (activeTasks().length > 0) {
                <section class="overview-section">
                  <div class="ov-section-head">
                    <span class="section-label">Active Tasks</span>
                    <button class="btn btn-ghost btn-xs" (click)="tab.set('tasks')">View all</button>
                  </div>
                  <div class="active-tasks-list">
                    @for (task of activeTasks(); track task.id) {
                      <div class="active-task-row">
                        <div class="task-check"></div>
                        <div class="task-info">
                          <span class="task-title-sm">{{ task.title }}</span>
                          <div class="task-meta-row">
                            @if (task.dueDate) {
                              <span class="task-due">
                                <span class="material-symbols-outlined" style="font-size:12px">event</span>
                                {{ task.dueDate | date:'MMM d' }}
                              </span>
                            }
                            <span class="badge-priority priority-{{ task.priority }}">{{ getPriorityLabel(task.priority) }}</span>
                          </div>
                        </div>
                      </div>
                    }
                  </div>
                </section>
              }

              @if (recentCanvases().length > 0) {
                <section class="overview-section">
                  <div class="ov-section-head">
                    <span class="section-label">Recent Canvas</span>
                  </div>
                  <div class="canvas-scroll">
                    @for (session of recentCanvases(); track session.id) {
                      <div class="canvas-thumb" [routerLink]="['/app/canvas', session.id]">
                        <div class="canvas-thumb-img">
                          <span class="material-symbols-outlined" style="font-size:36px;opacity:0.2">draw</span>
                        </div>
                        <span class="canvas-thumb-name">{{ session.name }}</span>
                        <span class="canvas-thumb-date">{{ relativeTime(session.updatedAt) }}</span>
                      </div>
                    }
                  </div>
                </section>
              }
            }

            @case ('notes') {
              @if (notes().length === 0) {
                <div class="empty-state">
                  <span class="material-symbols-outlined" style="font-size:48px">note</span>
                  <p>No notes in this project</p>
                </div>
              } @else {
                <div class="items-list">
                  @for (note of notes(); track note.id) {
                    <div class="card card-pad card-hover">
                      @if (note.title) { <strong style="font-size:14px;display:block;margin-bottom:4px">{{ note.title }}</strong> }
                      <p style="font-size:13px;color:var(--text-3);margin:0">{{ note.content.slice(0, 120) }}{{ note.content.length > 120 ? '…' : '' }}</p>
                    </div>
                  }
                </div>
              }
            }

            @case ('tasks') {
              @if (tasks().length === 0) {
                <div class="empty-state">
                  <span class="material-symbols-outlined" style="font-size:48px">task_alt</span>
                  <p>No tasks in this project</p>
                </div>
              } @else {
                <div class="items-list">
                  @for (task of tasks(); track task.id) {
                    <div class="card card-pad">
                      <div class="task-item-row">
                        <span style="flex:1;font-size:14px;font-weight:500">{{ task.title }}</span>
                        <span class="badge-priority priority-{{ task.priority }}">{{ task.priority }}</span>
                        <span class="badge-status status-{{ task.status }}">{{ task.status }}</span>
                      </div>
                    </div>
                  }
                </div>
              }
            }

            @case ('kanban') {
              <div class="kanban-board">
                @for (col of kanbanColumns; track col.status) {
                  <div class="kanban-col">
                    <div class="kanban-col-head">
                      <span class="kanban-col-title">{{ col.label }}</span>
                      <span class="kanban-col-count">{{ getTasksByStatus(col.status).length }}</span>
                    </div>
                    <div class="kanban-col-body">
                      @for (task of getTasksByStatus(col.status); track task.id) {
                        <div class="kanban-card">
                          <div class="kanban-card-title">{{ task.title }}</div>
                          <div class="kanban-card-meta">
                            <span class="badge-priority priority-{{ task.priority }}">{{ task.priority }}</span>
                            @if (task.dueDate) {
                              <span style="font-size:10px;color:var(--text-3)">{{ task.dueDate | date:'MMM d' }}</span>
                            }
                          </div>
                        </div>
                      }
                      @if (getTasksByStatus(col.status).length === 0) {
                        <div class="kanban-empty">No tasks</div>
                      }
                    </div>
                  </div>
                }
              </div>
            }

            @case ('canvas') {
              @if (canvasSessions().length === 0) {
                <div class="empty-state">
                  <span class="material-symbols-outlined" style="font-size:48px">draw</span>
                  <p>No canvas sessions linked to this project</p>
                </div>
              } @else {
                <div class="canvas-grid">
                  @for (session of canvasSessions(); track session.id) {
                    <div class="canvas-card" [routerLink]="['/app/canvas', session.id]">
                      <div class="canvas-card-thumb">
                        <span class="material-symbols-outlined" style="font-size:40px;opacity:0.15">draw</span>
                      </div>
                      <div class="canvas-card-body">
                        <span class="canvas-card-name">{{ session.name }}</span>
                        <span class="canvas-card-date">{{ relativeTime(session.updatedAt) }}</span>
                      </div>
                    </div>
                  }
                </div>
              }
            }
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .proj-wrap {
      max-width: 900px;
      margin: 0 auto;
      padding: 24px;
    }

    .loading-center {
      display: flex;
      justify-content: center;
      padding: 64px;
    }

    .proj-header {
      display: flex;
      gap: 16px;
      margin-bottom: 28px;
      align-items: flex-start;
    }

    .proj-color-bar {
      width: 5px;
      border-radius: 3px;
      min-height: 72px;
      flex-shrink: 0;
    }

    .proj-header-body { flex: 1; }

    .proj-name-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 4px;
      flex-wrap: wrap;
    }

    .proj-name {
      margin: 0;
      font-size: 28px;
      font-weight: 700;
      letter-spacing: -0.5px;
      color: var(--text);
    }

    .proj-desc {
      margin: 0 0 10px;
      font-size: 13.5px;
      color: var(--text-3);
    }

    .proj-status-row {
      display: flex;
      align-items: center;
      margin-top: 8px;
    }

    .badge-status {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 10px;
      border-radius: 99px;
      font-size: 11.5px;
      font-weight: 500;
    }

    .badge-status.badge-active   { background: color-mix(in oklch, var(--green) 12%, transparent);   color: var(--green);   }
    .badge-status.badge-paused   { background: color-mix(in oklch, var(--orange) 12%, transparent);  color: var(--orange);  }
    .badge-status.badge-completed { background: color-mix(in oklch, var(--accent) 12%, transparent); color: var(--accent);  }
    .badge-status.badge-archived { background: color-mix(in oklch, var(--text-3) 12%, transparent);  color: var(--text-3);  }

    .status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .tab-count {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 18px;
      height: 18px;
      padding: 0 5px;
      border-radius: 99px;
      background: var(--border-2);
      font-size: 10px;
      font-weight: 600;
      margin-left: 4px;
    }

    /* Bento */
    .bento-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      margin-bottom: 20px;
    }

    .bento-card {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: var(--r-md);
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      cursor: pointer;
      transition: border-color var(--t);

      &:hover { border-color: color-mix(in oklch, var(--accent) 40%, transparent); }
    }

    .bento-num { font-size: 22px; font-weight: 700; color: var(--text); }
    .bento-lbl { font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-3); }

    .quick-actions {
      display: flex;
      gap: 10px;
      margin-bottom: 24px;
    }

    .overview-section { margin-bottom: 28px; }

    .ov-section-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;
    }

    .section-label {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      color: var(--text-3);
    }

    .active-tasks-list { display: flex; flex-direction: column; gap: 8px; }

    .active-task-row {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: var(--r-sm);
      padding: 10px;
      transition: background var(--t);

      &:hover { background: var(--surface-3); }
    }

    .task-check {
      width: 16px;
      height: 16px;
      border-radius: 3px;
      border: 2px solid var(--border-2);
      flex-shrink: 0;
      margin-top: 2px;
    }

    .task-info { flex: 1; }
    .task-title-sm { font-size: 13.5px; font-weight: 500; display: block; margin-bottom: 4px; }

    .task-meta-row {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .task-due {
      display: flex;
      align-items: center;
      gap: 3px;
      font-size: 11.5px;
      color: var(--text-3);
    }

    .badge-priority {
      font-size: 10px;
      font-weight: 600;
      padding: 1px 7px;
      border-radius: 99px;
      text-transform: uppercase;
    }

    .priority-urgent { background: color-mix(in oklch, var(--red) 14%, transparent); color: var(--red); }
    .priority-high   { background: color-mix(in oklch, var(--orange) 14%, transparent); color: var(--orange); }
    .priority-medium { background: color-mix(in oklch, oklch(80% 0.18 85) 14%, transparent); color: oklch(80% 0.18 85); }
    .priority-low    { background: color-mix(in oklch, var(--text-3) 14%, transparent); color: var(--text-3); }

    .canvas-scroll {
      display: flex;
      gap: 14px;
      overflow-x: auto;
      padding-bottom: 8px;
    }

    .canvas-thumb {
      min-width: 150px;
      flex-shrink: 0;
      cursor: pointer;
    }

    .canvas-thumb-img {
      height: 90px;
      background: var(--surface-3);
      background-image: radial-gradient(circle, var(--border) 1px, transparent 1px);
      background-size: 16px 16px;
      border: 1px solid var(--border);
      border-radius: var(--r-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 6px;
    }

    .canvas-thumb-name {
      display: block;
      font-size: 12.5px;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .canvas-thumb-date { display: block; font-size: 11px; color: var(--text-3); }

    .items-list { display: flex; flex-direction: column; gap: 8px; }

    .task-item-row { display: flex; align-items: center; gap: 8px; }

    .kanban-board {
      display: flex;
      gap: 10px;
      overflow-x: auto;
      padding-bottom: 12px;
    }

    .kanban-col {
      min-width: 190px;
      flex-shrink: 0;
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: var(--r-sm);
      overflow: hidden;
    }

    .kanban-col-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 10px;
      background: var(--surface-3);
      border-bottom: 1px solid var(--border);
    }

    .kanban-col-title {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      color: var(--text-3);
    }

    .kanban-col-count {
      font-size: 11px;
      background: var(--border-2);
      padding: 1px 6px;
      border-radius: 99px;
    }

    .kanban-col-body { padding: 8px; display: flex; flex-direction: column; gap: 8px; min-height: 80px; }

    .kanban-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 5px;
      padding: 9px;
    }

    .kanban-card-title { font-size: 12.5px; font-weight: 500; margin-bottom: 6px; }
    .kanban-card-meta { display: flex; align-items: center; gap: 5px; }
    .kanban-empty { font-size: 12px; color: var(--text-3); text-align: center; padding: 12px; }

    .canvas-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
      gap: 14px;
    }

    .canvas-card {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: var(--r-sm);
      overflow: hidden;
      cursor: pointer;
      transition: transform var(--t);

      &:hover { transform: translateY(-2px); }
    }

    .canvas-card-thumb {
      height: 110px;
      background: var(--surface-3);
      background-image: radial-gradient(circle, var(--border) 1px, transparent 1px);
      background-size: 16px 16px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .canvas-card-body {
      padding: 9px 12px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .canvas-card-name { font-size: 13px; font-weight: 600; }
    .canvas-card-date { font-size: 11px; color: var(--text-3); }
  `],
})
export class ProjectDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly projectsApi = inject(ProjectsApiService);
  private readonly notesApi = inject(NotesApiService);
  private readonly tasksApi = inject(TasksApiService);
  private readonly canvasApi = inject(CanvasApiService);
  private readonly authService = inject(AuthService);

  readonly project = signal<Project | null>(null);
  readonly notes = signal<Note[]>([]);
  readonly tasks = signal<Task[]>([]);
  readonly canvasSessions = signal<CanvasSession[]>([]);
  readonly loading = signal(true);
  readonly tab = signal<TabId>('overview');
  selectedStatus = 'active';

  readonly kanbanColumns = KANBAN_COLS;

  readonly activeTasks = computed(() =>
    this.tasks().filter(t => t.status === 'doing' || t.status === 'todo').slice(0, 5),
  );

  readonly recentCanvases = computed(() => this.canvasSessions().slice(0, 3));

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    this.projectsApi.getById(id).subscribe({
      next: (project) => {
        this.project.set(project);
        this.selectedStatus = project.status;
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });

    this.notesApi.getAll({ projectId: id }).subscribe({ next: (notes) => this.notes.set(notes) });
    this.tasksApi.getAll({ projectId: id }).subscribe({ next: (tasks) => this.tasks.set(tasks) });

    this.canvasApi.getAll({ projectId: id }).subscribe({
      next: (sessions) => {
        this.canvasSessions.set([...sessions].sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        ));
      },
      error: () => {
        const userId = this.authService.currentUser()?.id ?? 'local';
        db.canvasSessions.where('userId').equals(userId).toArray().then((sessions) => {
          this.canvasSessions.set([...sessions].sort(
            (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
          ));
        });
      },
    });
  }

  updateStatus(status: string): void {
    const project = this.project();
    if (!project) return;
    this.projectsApi.update(project.id, { status }).subscribe({ next: (updated) => this.project.set(updated) });
  }

  createNote(): void { this.router.navigate(['/app/inbox']); }
  createTask(): void { this.router.navigate(['/app/tasks']); }

  getTasksByStatus(status: string): Task[] {
    return this.tasks().filter(t => t.status === status);
  }

  getStatusColor(status: string): string {
    const map: Record<string, string> = {
      active: '#34d399', paused: '#f59e0b', archived: '#9ca3af', completed: '#a78bfa',
    };
    return map[status] ?? '#9ca3af';
  }

  getPriorityLabel(priority: string): string {
    const map: Record<string, string> = { urgent: 'P1', high: 'P2', medium: 'P3', low: 'P4' };
    return map[priority] ?? priority;
  }

  relativeTime(date: Date | string): string {
    const d = new Date(date);
    const diffMs = Date.now() - d.getTime();
    const diffHrs = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffHrs < 1) return 'Just now';
    if (diffHrs < 24) return `${diffHrs}h ago`;
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays} days ago`;
  }
}
