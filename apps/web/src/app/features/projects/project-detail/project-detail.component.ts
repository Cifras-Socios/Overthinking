import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormsModule } from '@angular/forms';
import type { Project, Note, Task, CanvasSession } from '@overthinking/domain';
import { ProjectsApiService } from '../../../data-access/api-clients/projects-api.service';
import { NotesApiService } from '../../../data-access/api-clients/notes-api.service';
import { TasksApiService } from '../../../data-access/api-clients/tasks-api.service';
import { CanvasApiService } from '../../../data-access/api-clients/canvas-api.service';
import { NotesRepository } from '../../../data-access/repositories/notes.repository';
import { AuthService } from '../../../core/auth/auth.service';
import { db } from '../../../data-access/local-db/db';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatTabsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="project-detail-container">
      @if (loading()) {
        <div class="loading-state">
          <mat-progress-spinner diameter="48" mode="indeterminate" />
        </div>
      } @else if (project()) {
        <div class="project-header">
          <div class="project-color-strip" [style.background]="project()!.color ?? 'var(--ot-primary)'"></div>
          <div class="project-header-content">
            <div class="project-name-row">
              <h1 class="project-name">{{ project()!.name }}</h1>
              <span class="status-chip status-{{ project()!.status }}">
                <span class="status-dot-sm" [style.background]="getStatusColor(project()!.status)"></span>
                {{ project()!.status }}
              </span>
            </div>
            @if (project()!.description) {
              <p class="project-desc">{{ project()!.description }}</p>
            }
            <div class="project-status">
              <mat-select
                [(ngModel)]="selectedStatus"
                (ngModelChange)="updateStatus($event)"
                class="status-select"
              >
                <mat-option value="active">Active</mat-option>
                <mat-option value="paused">Paused</mat-option>
                <mat-option value="completed">Completed</mat-option>
                <mat-option value="archived">Archived</mat-option>
              </mat-select>
            </div>
          </div>
        </div>

        <!-- Tab order: Overview | Notes | Tasks | Kanban | Canvas -->
        <mat-tab-group>

          <!-- Tab 1: Overview -->
          <mat-tab label="Overview">
            <div class="tab-content">
              <!-- Bento stat cards -->
              <div class="bento-grid">
                <div class="bento-card">
                  <mat-icon class="bento-icon">sticky_note_2</mat-icon>
                  <div class="bento-num">{{ notes().length }}</div>
                  <div class="bento-label">Notes</div>
                </div>
                <div class="bento-card">
                  <mat-icon class="bento-icon">task_alt</mat-icon>
                  <div class="bento-num">{{ tasks().length }}</div>
                  <div class="bento-label">Tasks</div>
                </div>
                <div class="bento-card">
                  <mat-icon class="bento-icon">draw</mat-icon>
                  <div class="bento-num">{{ canvasSessions().length }}</div>
                  <div class="bento-label">Canvas</div>
                </div>
              </div>

              <!-- Quick action buttons -->
              <div class="quick-actions">
                <button mat-raised-button color="primary" (click)="createNote()">
                  <mat-icon>add</mat-icon>
                  New Note
                </button>
                <button mat-stroked-button (click)="createTask()">
                  <mat-icon>add_task</mat-icon>
                  New Task
                </button>
              </div>

              <!-- Active tasks -->
              <section class="overview-section">
                <div class="overview-section-header">
                  <h3>Active Tasks</h3>
                  <button mat-button (click)="tabGroup.selectedIndex = 3">View all</button>
                </div>
                @if (activeTasks().length === 0) {
                  <div class="empty-tab small">
                    <mat-icon>task_alt</mat-icon>
                    <p>No active tasks</p>
                  </div>
                } @else {
                  <div class="active-tasks-list">
                    @for (task of activeTasks(); track task.id) {
                      <div class="active-task-row">
                        <div class="task-check"></div>
                        <div class="task-info">
                          <span class="task-title">{{ task.title }}</span>
                          <div class="task-meta">
                            @if (task.dueDate) {
                              <span class="task-due">
                                <mat-icon>event</mat-icon>
                                {{ task.dueDate | date:'MMM d' }}
                              </span>
                            }
                            <span class="priority-badge priority-{{ task.priority }}">{{ getPriorityLabel(task.priority) }}</span>
                          </div>
                        </div>
                      </div>
                    }
                  </div>
                }
              </section>

              <!-- Recent canvas -->
              @if (recentCanvases().length > 0) {
                <section class="overview-section">
                  <div class="overview-section-header">
                    <h3>Recent Canvas</h3>
                  </div>
                  <div class="canvas-scroll">
                    @for (session of recentCanvases(); track session.id) {
                      <div class="canvas-thumb" [routerLink]="['/app/canvas', session.id]">
                        <div class="canvas-thumb-img">
                          <mat-icon>draw</mat-icon>
                        </div>
                        <span class="canvas-thumb-name">{{ session.name }}</span>
                        <span class="canvas-thumb-date">{{ relativeTime(session.updatedAt) }}</span>
                      </div>
                    }
                  </div>
                </section>
              }
            </div>
          </mat-tab>

          <!-- Tab 2: Notes -->
          <mat-tab label="Notes">
            <div class="tab-content">
              @if (notes().length === 0) {
                <div class="empty-tab">
                  <mat-icon>note</mat-icon>
                  <p>No notes in this project</p>
                </div>
              } @else {
                <div class="items-list">
                  @for (note of notes(); track note.id) {
                    <mat-card appearance="outlined" class="item-card">
                      <mat-card-content>
                        @if (note.title) {
                          <strong>{{ note.title }}</strong>
                        }
                        <p>{{ note.content.slice(0, 120) }}{{ note.content.length > 120 ? '...' : '' }}</p>
                      </mat-card-content>
                    </mat-card>
                  }
                </div>
              }
            </div>
          </mat-tab>

          <!-- Tab 3: Tasks -->
          <mat-tab label="Tasks">
            <div class="tab-content">
              @if (tasks().length === 0) {
                <div class="empty-tab">
                  <mat-icon>task_alt</mat-icon>
                  <p>No tasks in this project</p>
                </div>
              } @else {
                <div class="items-list">
                  @for (task of tasks(); track task.id) {
                    <mat-card appearance="outlined" class="item-card">
                      <mat-card-content>
                        <div class="task-row">
                          <span>{{ task.title }}</span>
                          <span class="priority-badge priority-{{ task.priority }}">{{ task.priority }}</span>
                          <span class="status-badge status-{{ task.status }}">{{ task.status }}</span>
                        </div>
                      </mat-card-content>
                    </mat-card>
                  }
                </div>
              }
            </div>
          </mat-tab>

          <!-- Tab 4: Kanban -->
          <mat-tab label="Kanban">
            <div class="tab-content">
              <div class="kanban-board">
                @for (col of kanbanColumns; track col.status) {
                  <div class="kanban-col">
                    <div class="kanban-col-header">
                      <span class="kanban-col-title">{{ col.label }}</span>
                      <span class="kanban-col-count">{{ getTasksByStatus(col.status).length }}</span>
                    </div>
                    <div class="kanban-col-body">
                      @for (task of getTasksByStatus(col.status); track task.id) {
                        <div class="kanban-card">
                          <div class="kanban-card-title">{{ task.title }}</div>
                          <div class="kanban-card-meta">
                            <span class="priority-badge priority-{{ task.priority }}">{{ task.priority }}</span>
                            @if (task.dueDate) {
                              <span class="kanban-due">{{ task.dueDate | date:'MMM d' }}</span>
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
            </div>
          </mat-tab>

          <!-- Tab 5: Canvas -->
          <mat-tab label="Canvas">
            <div class="tab-content">
              @if (canvasSessions().length === 0) {
                <div class="empty-tab">
                  <mat-icon>draw</mat-icon>
                  <p>No canvas sessions linked to this project</p>
                </div>
              } @else {
                <div class="canvas-grid">
                  @for (session of canvasSessions(); track session.id) {
                    <div class="canvas-card" [routerLink]="['/app/canvas', session.id]">
                      <div class="canvas-card-thumb">
                        <mat-icon>draw</mat-icon>
                      </div>
                      <div class="canvas-card-body">
                        <span class="canvas-card-name">{{ session.name }}</span>
                        <span class="canvas-card-date">{{ relativeTime(session.updatedAt) }}</span>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          </mat-tab>

        </mat-tab-group>
      }
    </div>
  `,
  styles: [
    `
    .project-detail-container {
      max-width: 900px;
      margin: 0 auto;
      color: var(--ot-on-surface);
      font-family: var(--ot-font);
    }

    .loading-state {
      display: flex;
      justify-content: center;
      padding: 64px;
    }

    .project-header {
      display: flex;
      gap: 16px;
      margin-bottom: 32px;
      align-items: flex-start;
    }

    .project-color-strip {
      width: 6px;
      border-radius: 3px;
      min-height: 80px;
      flex-shrink: 0;
    }

    .project-header-content { flex: 1; }

    .project-name-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 4px;
    }

    .project-name {
      margin: 0;
      font-size: 30px;
      font-weight: 700;
      letter-spacing: 0;
    }

    .status-chip {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 3px 10px;
      border-radius: 99px;
      font-size: 12px;
      font-weight: 500;
      border: 1px solid var(--ot-outline-variant);
    }

    .status-active { background: rgba(52, 211, 153, 0.1); color: var(--ot-tertiary); border-color: rgba(52, 211, 153, 0.2); }
    .status-paused { background: rgba(245, 158, 11, 0.1); color: #f59e0b; border-color: rgba(245, 158, 11, 0.2); }
    .status-completed { background: rgba(167, 139, 250, 0.1); color: var(--ot-primary); border-color: rgba(167, 139, 250, 0.2); }
    .status-archived { background: rgba(107, 114, 128, 0.1); color: #9ca3af; border-color: rgba(107, 114, 128, 0.2); }

    .status-dot-sm {
      width: 6px;
      height: 6px;
      border-radius: 50%;
    }

    .project-desc {
      margin: 0 0 12px;
      color: var(--ot-on-surface-variant);
      font-size: 14px;
    }

    .status-select {
      width: 160px;
    }

    .tab-content {
      padding: 24px 0;
    }

    /* Bento grid */
    .bento-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      margin-bottom: 24px;
    }

    .bento-card {
      background: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 8px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      aspect-ratio: 1;
      justify-content: space-between;
      cursor: pointer;
      transition: border-color 0.2s;
    }

    .bento-card:hover {
      background: var(--ot-surface-container-high);
      border-color: rgba(167, 139, 250, 0.4);
    }

    .bento-icon {
      color: var(--ot-primary);
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .bento-num {
      font-size: 24px;
      font-weight: 700;
    }

    .bento-label {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0;
      color: var(--ot-on-surface-variant);
    }

    /* Quick actions */
    .quick-actions {
      display: flex;
      gap: 12px;
      margin-bottom: 32px;
    }

    .quick-actions button { flex: 1; }

    /* Overview sections */
    .overview-section { margin-bottom: 32px; }

    .overview-section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }

    .overview-section-header h3 {
      margin: 0;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0;
      color: var(--ot-on-surface-variant);
    }

    .active-tasks-list { display: flex; flex-direction: column; gap: 8px; }

    .active-task-row {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      background: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 8px;
      padding: 12px;
      cursor: pointer;
      transition: background 0.15s;
    }

    .active-task-row:hover { background: var(--ot-surface-container-high); }

    .task-check {
      width: 18px;
      height: 18px;
      border-radius: 4px;
      border: 2px solid var(--ot-outline-variant);
      flex-shrink: 0;
      margin-top: 2px;
    }

    .task-info { flex: 1; }
    .task-title { font-size: 14px; font-weight: 500; display: block; margin-bottom: 4px; }

    .task-meta {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .task-due {
      display: flex;
      align-items: center;
      gap: 3px;
      font-size: 12px;
      color: var(--ot-on-surface-variant);
    }

    .task-due mat-icon { font-size: 12px; width: 12px; height: 12px; }

    /* Canvas scroll */
    .canvas-scroll {
      display: flex;
      gap: 16px;
      overflow-x: auto;
      padding-bottom: 8px;
    }

    .canvas-thumb {
      min-width: 160px;
      flex-shrink: 0;
      cursor: pointer;
    }

    .canvas-thumb-img {
      height: 100px;
      background-color: #050507;
      background-image: radial-gradient(circle, var(--ot-outline-variant) 1px, transparent 1px);
      background-size: 20px 20px;
      border: 1px solid var(--ot-outline-variant);
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 6px;
    }

    .canvas-thumb-img mat-icon { opacity: 0.2; font-size: 36px; width: 36px; height: 36px; }

    .canvas-thumb-name {
      display: block;
      font-size: 13px;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .canvas-thumb-date {
      display: block;
      font-size: 11px;
      color: var(--ot-secondary);
    }

    /* Canvas grid (Canvas tab) */
    .canvas-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 16px;
    }

    .canvas-card {
      background: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 8px;
      overflow: hidden;
      cursor: pointer;
      transition: transform 0.2s;
    }

    .canvas-card:hover { transform: translateY(-2px); }

    .canvas-card-thumb {
      height: 120px;
      background-color: #050507;
      background-image: radial-gradient(circle, var(--ot-outline-variant) 1px, transparent 1px);
      background-size: 20px 20px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .canvas-card-thumb mat-icon { opacity: 0.15; font-size: 40px; width: 40px; height: 40px; }

    .canvas-card-body {
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .canvas-card-name { font-size: 13px; font-weight: 600; }
    .canvas-card-date { font-size: 11px; color: var(--ot-secondary); }

    /* Kanban */
    .kanban-board {
      display: flex;
      gap: 12px;
      overflow-x: auto;
      padding-bottom: 12px;
    }

    .kanban-col {
      min-width: 200px;
      flex-shrink: 0;
      background: var(--ot-surface-container-low);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 8px;
      overflow: hidden;
    }

    .kanban-col-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 12px;
      background: var(--ot-surface-container);
      border-bottom: 1px solid var(--ot-outline-variant);
    }

    .kanban-col-title { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0; color: var(--ot-on-surface-variant); }
    .kanban-col-count { font-size: 12px; background: var(--ot-surface-container-highest); padding: 1px 7px; border-radius: 99px; }

    .kanban-col-body { padding: 8px; display: flex; flex-direction: column; gap: 8px; min-height: 80px; }

    .kanban-card {
      background: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 6px;
      padding: 10px;
    }

    .kanban-card-title { font-size: 13px; font-weight: 500; margin-bottom: 6px; }
    .kanban-card-meta { display: flex; align-items: center; gap: 6px; }
    .kanban-due { font-size: 10px; color: var(--ot-secondary); }
    .kanban-empty { font-size: 12px; color: var(--ot-outline); text-align: center; padding: 12px; }

    /* Shared */
    .empty-tab {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 48px;
      color: var(--ot-on-surface-variant);
    }

    .empty-tab.small { padding: 24px; }

    .empty-tab mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
    }

    .items-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .item-card mat-card-content { padding: 12px 16px !important; }
    .item-card p { margin: 4px 0 0; font-size: 13px; color: var(--ot-on-surface-variant); }

    .task-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .task-row span:first-child { flex: 1; }

    .priority-badge, .status-badge {
      font-size: 10px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 10px;
      text-transform: uppercase;
    }

    .priority-urgent { background: rgba(239, 68, 68, 0.2); color: #f87171; }
    .priority-high { background: rgba(249, 115, 22, 0.2); color: #fb923c; }
    .priority-medium { background: rgba(234, 179, 8, 0.2); color: #fbbf24; }
    .priority-low { background: rgba(107, 114, 128, 0.2); color: #9ca3af; }

    .status-todo { background: rgba(99, 102, 241, 0.2); color: #818cf8; }
    .status-doing { background: rgba(34, 197, 94, 0.2); color: #4ade80; }
    .status-done { background: rgba(107, 114, 128, 0.2); color: #9ca3af; }
  `,
  ],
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
  selectedStatus = 'active';

  // Tab group reference for navigation
  tabGroup: { selectedIndex: number } = { selectedIndex: 0 };

  readonly kanbanColumns = [
    { status: 'backlog', label: 'Backlog' },
    { status: 'todo', label: 'To Do' },
    { status: 'doing', label: 'Doing' },
    { status: 'review', label: 'Review' },
    { status: 'done', label: 'Done' },
  ];

  readonly activeTasks = computed(() =>
    this.tasks().filter((t) => t.status === 'doing' || t.status === 'todo').slice(0, 5),
  );

  readonly recentCanvases = computed(() =>
    this.canvasSessions().slice(0, 3),
  );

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

    this.notesApi.getAll({ projectId: id }).subscribe({
      next: (notes) => this.notes.set(notes),
    });

    this.tasksApi.getAll({ projectId: id }).subscribe({
      next: (tasks) => this.tasks.set(tasks),
    });

    // Load canvas sessions for this project
    this.canvasApi.getAll({ projectId: id }).subscribe({
      next: (sessions) => {
        const sorted = sessions.sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        );
        this.canvasSessions.set(sorted);
      },
      error: () => {
        // Fallback: load from Dexie without project filter
        const userId = this.authService.currentUser()?.id ?? 'local';
        db.canvasSessions
          .where('userId')
          .equals(userId)
          .toArray()
          .then((sessions) => {
            const sorted = sessions.sort(
              (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
            );
            this.canvasSessions.set(sorted);
          });
      },
    });
  }

  updateStatus(status: string): void {
    const project = this.project();
    if (!project) return;
    this.projectsApi.update(project.id, { status }).subscribe({
      next: (updated) => this.project.set(updated),
    });
  }

  createNote(): void {
    // Navigate to inbox/capture with project pre-selected
    this.router.navigate(['/app/inbox']);
  }

  createTask(): void {
    this.router.navigate(['/app/tasks']);
  }

  getTasksByStatus(status: string): Task[] {
    return this.tasks().filter((t) => t.status === status);
  }

  getStatusColor(status: string): string {
    const map: Record<string, string> = {
      active: '#34d399',
      paused: '#f59e0b',
      archived: '#9ca3af',
      completed: '#a78bfa',
    };
    return map[status] ?? '#9ca3af';
  }

  getPriorityLabel(priority: string): string {
    const map: Record<string, string> = {
      urgent: 'P1',
      high: 'P2',
      medium: 'P3',
      low: 'P4',
    };
    return map[priority] ?? priority;
  }

  relativeTime(date: Date | string): string {
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffHrs = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffHrs < 1) return 'Updated just now';
    if (diffHrs < 24) return `Updated ${diffHrs}h ago`;
    if (diffDays === 1) return 'Updated yesterday';
    return `Updated ${diffDays} days ago`;
  }
}
