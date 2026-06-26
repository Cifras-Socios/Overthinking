import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { MatDialog } from '@angular/material/dialog';
import type { Task, TaskStatus } from '@overthinking/domain';
import { TasksApiService, type CreateTaskDto } from '../../data-access/api-clients/tasks-api.service';
import { CreateTaskDialogComponent } from '../tasks/create-task-dialog.component';
import { PlanService } from '../../core/services/plan.service';

interface ColumnConfig {
  id: TaskStatus;
  label: string;
}

const COLUMNS: ColumnConfig[] = [
  { id: 'backlog', label: 'Backlog' },
  { id: 'todo',    label: 'To Do'   },
  { id: 'doing',   label: 'Doing'   },
  { id: 'review',  label: 'Review'  },
  { id: 'done',    label: 'Done'    },
];

@Component({
  selector: 'app-kanban',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, DragDropModule],
  template: `
    <!-- ── Page header ── -->
    <div class="page-header">
      <div class="page-header-text">
        <h1 class="page-title">Kanban</h1>
        <p class="page-subtitle">{{ allTasks().length }} tasks total</p>
      </div>
      <button class="new-task-btn" (click)="openCreateDialog()"
        [disabled]="!canAddTask()"
        [title]="canAddTask() ? '' : 'Free plan: 25 active tasks max. Upgrade to Premium.'">
        <span class="material-symbols-outlined" style="font-size:18px">add</span>
        New Task
      </button>
    </div>

    <!-- ── Desktop board (≥ 768px) ── -->
    <div class="board-view">
      @for (col of COLUMNS; track col.id) {
        <div class="board-column">
          <div class="col-header">
            <span class="col-label">{{ col.label }}</span>
            <span class="col-count">{{ countFor(col.id) }}</span>
          </div>
          <div class="col-list"
               cdkDropList
               [id]="col.id"
               [cdkDropListConnectedTo]="connectedLists"
               (cdkDropListDropped)="onBoardDrop($event, col.id)">
            @if (loading()) {
              <div class="col-empty">
                <span class="material-symbols-outlined spin" style="font-size:20px">sync</span>
              </div>
            } @else {
              @for (task of tasksFor(col.id); track task.id) {
                <div class="task-card" cdkDrag [cdkDragData]="task">
                  <div class="priority-bar" [style.background]="priorityColor(task.priority)"></div>
                  <div class="task-body">
                    <div class="task-top">
                      <h3 class="task-title">{{ task.title }}</h3>
                    </div>
                    @if (task.description) {
                      <p class="task-desc">{{ task.description }}</p>
                    }
                    <div class="task-meta">
                      <span class="badge" [class]="'badge--' + task.priority">
                        {{ priorityLabel(task.priority) }}
                      </span>
                      @if (task.dueDate) {
                        <span class="badge badge--date">
                          <span class="material-symbols-outlined">schedule</span>
                          {{ task.dueDate | date:'MMM d' }}
                        </span>
                      }
                    </div>
                  </div>
                </div>
              }
              @if (tasksFor(col.id).length === 0) {
                <div class="col-empty">Nothing here yet</div>
              }
            }
          </div>
        </div>
      }
    </div>

    <!-- ── Mobile view (< 768px) ── -->
    <div class="mobile-view">
      <div class="tabs-bar">
        @for (col of COLUMNS; track col.id) {
          <button
            class="tab-pill"
            [class.tab-pill--active]="activeTab() === col.id"
            (click)="activeTab.set(col.id)"
          >
            {{ col.label }}
            <span class="tab-count">{{ countFor(col.id) }}</span>
          </button>
        }
      </div>

      <div class="task-list"
        cdkDropList
        [cdkDropListData]="activeTasks()"
        (cdkDropListDropped)="onDrop($event)"
      >
        @if (loading()) {
          <div class="empty-state">
            <span class="material-symbols-outlined spin">sync</span>
            Loading…
          </div>
        } @else if (activeTasks().length === 0) {
          <div class="empty-state">
            <span class="material-symbols-outlined">inbox</span>
            Nothing here yet
          </div>
        } @else {
          @for (task of activeTasks(); track task.id) {
            <div class="task-card" cdkDrag>
              <div class="priority-bar" [style.background]="priorityColor(task.priority)"></div>
              <div class="task-body">
                <div class="task-top">
                  <h3 class="task-title">{{ task.title }}</h3>
                  <button class="more-btn" (click)="$event.stopPropagation()">
                    <span class="material-symbols-outlined">more_horiz</span>
                  </button>
                </div>
                @if (task.description) {
                  <p class="task-desc">{{ task.description }}</p>
                }
                <div class="task-meta">
                  <span class="badge badge--priority" [class]="'badge--' + task.priority">
                    {{ priorityLabel(task.priority) }}
                  </span>
                  @if (task.dueDate) {
                    <span class="badge badge--date">
                      <span class="material-symbols-outlined">schedule</span>
                      {{ task.dueDate | date:'MMM d' }}
                    </span>
                  }
                  <div class="sync-badge" [class.sync-badge--synced]="task.syncStatus === 'synced'">
                    <span class="material-symbols-outlined">
                      {{ task.syncStatus === 'synced' ? 'cloud_done' : 'sync_problem' }}
                    </span>
                    {{ task.syncStatus === 'synced' ? 'Synced' : 'Pending sync' }}
                  </div>
                </div>
              </div>
            </div>
          }
        }
      </div>

      <button class="fab" (click)="openCreateDialog()" aria-label="New task">
        <span class="material-symbols-outlined">add</span>
      </button>
    </div>
  `,
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      font-family: var(--ot-font);
      -webkit-font-smoothing: antialiased;
      color: var(--ot-on-surface);
      height: 100%;
      overflow: hidden;
    }

    /* ── Page header ── */
    .page-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 20px 24px 16px;
      border-bottom: 1px solid var(--ot-outline-variant);
      flex-shrink: 0;
    }

    .page-title {
      font-size: 22px;
      font-weight: 700;
      margin: 0 0 2px;
      letter-spacing: -0.01em;
    }

    .page-subtitle {
      font-size: 13px;
      color: var(--ot-on-surface-variant);
      margin: 0;
    }

    .new-task-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 16px;
      background: var(--ot-primary);
      color: var(--ot-on-primary);
      border: none;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      transition: background 0.15s;
    }
    .new-task-btn:hover { background: var(--ot-primary-fixed-dim); }

    /* ── Desktop board ── */
    .board-view {
      display: none;
    }

    /* ── Mobile view ── */
    .mobile-view {
      display: contents;
      position: relative;
    }

    @media (min-width: 768px) {
      .mobile-view { display: none; }

      .board-view {
        display: grid;
        grid-template-columns: repeat(5, minmax(220px, 1fr));
        gap: 12px;
        padding: 16px 24px 24px;
        overflow-x: auto;
        overflow-y: hidden;
        flex: 1;
        min-height: 0;
        align-items: start;
      }

      .board-column {
        display: flex;
        flex-direction: column;
        background: var(--ot-surface-container);
        border: 1px solid var(--ot-outline-variant);
        border-radius: 10px;
        overflow: hidden;
        max-height: calc(100dvh - var(--topbar-h, 48px) - 73px);
      }

      .col-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 12px;
        border-bottom: 1px solid var(--ot-outline-variant);
        background: var(--ot-surface-container-high);
        flex-shrink: 0;
      }

      .col-label {
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--ot-on-surface-variant);
      }

      .col-count {
        font-size: 11px;
        font-weight: 700;
        color: var(--ot-on-surface-variant);
        background: var(--ot-surface-container-highest);
        border-radius: 9999px;
        padding: 1px 7px;
      }

      .col-list {
        flex: 1;
        overflow-y: auto;
        padding: 8px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        min-height: 48px;
      }

      .col-empty {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px 0;
        color: var(--ot-outline);
        font-size: 12px;
      }

      /* Compact task card in board */
      .board-view .task-card .task-body { padding: 10px 12px 10px; }
      .board-view .task-card .task-title { font-size: 13px; }
      .board-view .task-card .task-desc { font-size: 12px; margin-bottom: 8px; }
    }

    /* ── Tabs ── */
    .tabs-bar {
      position: sticky;
      top: 0;
      z-index: 10;
      background: var(--ot-background);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--ot-outline-variant);
      display: flex;
      gap: 8px;
      padding: 10px 16px;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .tabs-bar::-webkit-scrollbar { display: none; }

    .tab-pill {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 16px;
      border-radius: 9999px;
      border: 1px solid var(--ot-outline-variant);
      background: transparent;
      color: var(--ot-on-surface-variant);
      font-size: 13px;
      font-family: inherit;
      font-weight: 500;
      white-space: nowrap;
      cursor: pointer;
      transition: background 0.15s, color 0.15s, border-color 0.15s;
    }
    .tab-pill:hover { background: var(--ot-surface-container-high); color: var(--ot-on-surface); }
    .tab-pill--active {
      background: var(--accent-s);
      color: var(--ot-primary);
      border-color: oklch(from var(--accent) l c h / 0.35);
      box-shadow: 0 0 12px oklch(from var(--accent) l c h / 0.12);
    }

    .tab-count {
      font-size: 11px;
      background: var(--ot-surface-container-highest);
      border-radius: 9999px;
      padding: 0 6px;
      min-width: 18px;
      text-align: center;
    }
    .tab-pill--active .tab-count {
      background: oklch(from var(--accent) l c h / 0.15);
    }

    /* ── Task list ── */
    .task-list {
      padding: 16px 16px 120px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    /* ── Card ── */
    .task-card {
      display: flex;
      background: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 8px;
      overflow: hidden;
      cursor: grab;
      transition: background 0.15s, box-shadow 0.15s;
    }
    .task-card:hover { background: var(--ot-surface-container-high); }
    .task-card:active { cursor: grabbing; }

    .priority-bar {
      width: 4px;
      flex-shrink: 0;
      border-radius: 8px 0 0 8px;
    }

    .task-body {
      flex: 1;
      padding: 14px 14px 12px;
      min-width: 0;
    }

    .task-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 8px;
      margin-bottom: 10px;
    }

    .task-title {
      font-size: 15px;
      font-weight: 600;
      letter-spacing: 0;
      line-height: 1.4;
      color: var(--ot-on-surface);
      margin: 0;
      flex: 1;
    }

    .task-desc {
      font-size: 13px;
      color: var(--ot-secondary);
      margin: 0 0 10px;
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .more-btn {
      display: flex;
      align-items: center;
      background: none;
      border: none;
      color: var(--ot-outline);
      cursor: pointer;
      padding: 0;
      flex-shrink: 0;
      transition: color 0.15s;
    }
    .more-btn:hover { color: var(--ot-primary); }
    .more-btn .material-symbols-outlined { font-size: 20px; }

    /* ── Meta row ── */
    .task-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0;
      text-transform: uppercase;
      border: 1px solid;
    }
    .badge .material-symbols-outlined { font-size: 13px; }

    /* Priority variants */
    .badge--urgent, .badge--high {
      color: var(--ot-error);
      background: rgba(239, 68, 68, 0.1);
      border-color: rgba(239, 68, 68, 0.3);
    }
    .badge--medium {
      color: var(--ot-primary);
      background: rgba(167, 139, 250, 0.1);
      border-color: rgba(167, 139, 250, 0.3);
    }
    .badge--low {
      color: var(--ot-secondary);
      background: transparent;
      border-color: var(--ot-outline-variant);
    }
    .badge--date {
      color: var(--ot-secondary);
      background: transparent;
      border-color: var(--ot-outline-variant);
      text-transform: none;
      font-weight: 500;
      letter-spacing: 0;
    }

    /* Sync badge */
    .sync-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      margin-left: auto;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 500;
      background: var(--ot-surface-container-lowest);
      border: 1px solid var(--ot-outline-variant);
      color: var(--ot-secondary);
    }
    .sync-badge .material-symbols-outlined { font-size: 14px; }
    .sync-badge--synced {
      background: rgba(52, 211, 153, 0.08);
      border-color: rgba(52, 211, 153, 0.2);
      color: var(--ot-tertiary);
    }

    /* ── Empty / loading ── */
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      padding: 64px 0;
      color: var(--ot-outline);
      font-size: 14px;
    }
    .empty-state .material-symbols-outlined { font-size: 32px; }

    .spin { animation: spin 1.2s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* ── FAB ── */
    .fab {
      position: fixed;
      bottom: 96px;
      right: 24px;
      width: 56px;
      height: 56px;
      border-radius: 16px;
      background: var(--ot-primary);
      border: 1px solid rgba(196, 181, 253, 0.4);
      color: var(--ot-on-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 4px 24px rgba(167, 139, 250, 0.35);
      transition: transform 0.15s, background 0.15s;
      z-index: 40;
    }
    .fab:hover { background: var(--ot-primary-fixed-dim); transform: scale(1.05); }
    .fab:active { transform: scale(0.95); }
    .fab .material-symbols-outlined { font-size: 26px; font-weight: 600; }

    /* CDK drag */
    .cdk-drag-preview {
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
      opacity: 0.95;
    }
    .cdk-drag-placeholder { opacity: 0.25; }
    .cdk-drag-animating { transition: transform 250ms cubic-bezier(0,0,0.2,1); }
    .task-list.cdk-drop-list-dragging .task-card:not(.cdk-drag-placeholder) {
      transition: transform 250ms cubic-bezier(0,0,0.2,1);
    }
  `],
})
export class KanbanComponent implements OnInit {
  private readonly tasksApi = inject(TasksApiService);
  private readonly dialog = inject(MatDialog);
  private readonly planService = inject(PlanService);

  readonly COLUMNS = COLUMNS;
  readonly connectedLists = COLUMNS.map((c) => c.id);

  readonly allTasks = signal<Task[]>([]);
  readonly loading = signal(true);
  readonly activeTab = signal<TaskStatus>('doing');

  readonly activeTasks = computed(() =>
    this.allTasks().filter((t) => t.status === this.activeTab()),
  );

  readonly canAddTask = computed(() =>
    this.planService.canAddTask(this.allTasks().filter(t => t.status !== 'done').length)
  );

  tasksFor(status: TaskStatus): Task[] {
    return this.allTasks().filter((t) => t.status === status);
  }

  countFor(status: TaskStatus): number {
    return this.allTasks().filter((t) => t.status === status).length;
  }

  ngOnInit(): void {
    this.tasksApi.getAll().subscribe({
      next: (tasks) => { this.allTasks.set(tasks); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  onDrop(event: CdkDragDrop<Task[]>): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    }
  }

  onBoardDrop(event: CdkDragDrop<Task[]>, targetStatus: TaskStatus): void {
    if (event.previousContainer === event.container) return;
    const task = event.item.data as Task;
    this.allTasks.update((all) =>
      all.map((t) => (t.id === task.id ? { ...t, status: targetStatus } : t)),
    );
    this.tasksApi.update(task.id, { status: targetStatus }).subscribe();
  }

  priorityColor(priority: string): string {
    return ({ urgent: '#ef4444', high: '#ef4444', medium: 'rgba(167, 139, 250, 0.5)', low: '#3f3f46' } as Record<string,string>)[priority] ?? '#3f3f46';
  }

  priorityLabel(priority: string): string {
    return ({ urgent: 'Urgent', high: 'High', medium: 'Med', low: 'Low' } as Record<string,string>)[priority] ?? priority;
  }

  openCreateDialog(): void {
    this.dialog.open(CreateTaskDialogComponent, { width: '480px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((data: CreateTaskDto | undefined) => {
        if (!data) return;
        this.tasksApi.create(data).subscribe({
          next: (task) => this.allTasks.update((ts) => [...ts, task]),
        });
      });
  }
}
