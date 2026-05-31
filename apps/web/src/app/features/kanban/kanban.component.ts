import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  CdkDragDrop,
  DragDropModule,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import type { Task, TaskStatus } from '@overthinking/domain';
import { TasksApiService, type CreateTaskDto } from '../../data-access/api-clients/tasks-api.service';
import { CreateTaskDialogComponent } from '../tasks/create-task-dialog.component';

interface KanbanColumn {
  id: TaskStatus;
  label: string;
  color: string;
  tasks: Task[];
}

@Component({
  selector: 'app-kanban',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    DragDropModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSelectModule,
  ],
  template: `
    <div class="kanban-container">
      <div class="page-header">
        <div class="page-title">
          <mat-icon>view_kanban</mat-icon>
          <h1>Kanban</h1>
        </div>
        <button mat-raised-button color="primary" (click)="openCreateDialog()">
          <mat-icon>add</mat-icon>
          New Task
        </button>
      </div>

      @if (loading()) {
        <div class="loading-state">
          <mat-progress-spinner diameter="48" mode="indeterminate" />
        </div>
      } @else {
        <div class="kanban-board" cdkDropListGroup>
          @for (column of columns(); track column.id) {
            <div class="kanban-column">
              <div class="column-header" [style.border-color]="column.color">
                <span class="column-title">{{ column.label }}</span>
                <span class="task-count">{{ column.tasks.length }}</span>
              </div>

              <div
                class="task-drop-zone"
                cdkDropList
                [id]="column.id"
                [cdkDropListData]="column.tasks"
                (cdkDropListDropped)="onTaskDropped($event, column.id)"
              >
                @for (task of column.tasks; track task.id) {
                  <mat-card
                    cdkDrag
                    class="task-card"
                    appearance="outlined"
                    [style.border-left-color]="getPriorityColor(task.priority)"
                  >
                    <mat-card-content>
                      <p class="task-title">{{ task.title }}</p>
                      @if (task.description) {
                        <p class="task-desc">{{ task.description }}</p>
                      }
                      <div class="task-meta">
                        <span class="priority-badge priority-{{ task.priority }}">
                          {{ task.priority }}
                        </span>
                        @if (task.dueDate) {
                          <span class="due-date">
                            <mat-icon>schedule</mat-icon>
                            {{ task.dueDate | date:'MMM d' }}
                          </span>
                        }
                      </div>
                    </mat-card-content>
                  </mat-card>
                }

                @if (column.tasks.length === 0) {
                  <div class="empty-column">
                    <p>Drop tasks here</p>
                  </div>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
    .kanban-container { height: calc(100vh - 112px); display: flex; flex-direction: column; }

    .page-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 24px;
      flex-shrink: 0;
    }

    .page-title {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .page-title h1 { margin: 0; font-size: 28px; font-weight: 700; }
    .page-title mat-icon { font-size: 28px; width: 28px; height: 28px; color: #6750a4; }

    .loading-state {
      display: flex;
      justify-content: center;
      padding: 64px;
    }

    .kanban-board {
      display: flex;
      gap: 16px;
      overflow-x: auto;
      flex: 1;
      padding-bottom: 16px;
    }

    .kanban-column {
      flex: 0 0 280px;
      display: flex;
      flex-direction: column;
      background: rgba(255,255,255,0.03);
      border-radius: 12px;
      overflow: hidden;
    }

    .column-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      border-top: 3px solid;
      background: rgba(255,255,255,0.05);
    }

    .column-title {
      font-size: 13px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .task-count {
      background: rgba(255,255,255,0.1);
      padding: 2px 8px;
      border-radius: 10px;
      font-size: 12px;
      font-weight: 600;
    }

    .task-drop-zone {
      flex: 1;
      padding: 8px;
      min-height: 80px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .task-card {
      border-radius: 8px !important;
      border-left: 3px solid transparent !important;
      cursor: grab;
      transition: box-shadow 0.2s;
    }

    .task-card:active { cursor: grabbing; }

    .task-card mat-card-content { padding: 10px 12px !important; }

    .task-title {
      font-size: 13px;
      font-weight: 500;
      margin: 0 0 4px;
      line-height: 1.4;
    }

    .task-desc {
      font-size: 11px;
      opacity: 0.6;
      margin: 0 0 8px;
      overflow: hidden;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }

    .task-meta {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .priority-badge {
      font-size: 9px;
      font-weight: 700;
      padding: 2px 6px;
      border-radius: 8px;
      text-transform: uppercase;
    }

    .priority-urgent { background: rgba(239, 68, 68, 0.2); color: #f87171; }
    .priority-high { background: rgba(249, 115, 22, 0.2); color: #fb923c; }
    .priority-medium { background: rgba(234, 179, 8, 0.2); color: #fbbf24; }
    .priority-low { background: rgba(107, 114, 128, 0.2); color: #9ca3af; }

    .due-date {
      display: flex;
      align-items: center;
      gap: 2px;
      font-size: 10px;
      opacity: 0.6;
    }

    .due-date mat-icon {
      font-size: 11px;
      width: 11px;
      height: 11px;
    }

    .empty-column {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      color: rgba(255,255,255,0.2);
      font-size: 12px;
      border: 2px dashed rgba(255,255,255,0.1);
      border-radius: 8px;
      min-height: 100px;
    }

    .cdk-drag-preview {
      box-shadow: 0 8px 24px rgba(0,0,0,0.4);
    }

    .cdk-drag-placeholder {
      opacity: 0.3;
    }

    .cdk-drag-animating {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }
  `,
  ],
})
export class KanbanComponent implements OnInit {
  private readonly tasksApi = inject(TasksApiService);
  private readonly dialog = inject(MatDialog);

  private readonly allTasks = signal<Task[]>([]);
  readonly loading = signal(true);

  readonly COLUMN_CONFIG: { id: TaskStatus; label: string; color: string }[] = [
    { id: 'backlog', label: 'Backlog', color: '#6b7280' },
    { id: 'todo', label: 'To Do', color: '#6366f1' },
    { id: 'doing', label: 'Doing', color: '#22c55e' },
    { id: 'review', label: 'Review', color: '#f97316' },
    { id: 'done', label: 'Done', color: '#9ca3af' },
  ];

  readonly columns = computed<KanbanColumn[]>(() => {
    const tasks = this.allTasks();
    return this.COLUMN_CONFIG.map((col) => ({
      ...col,
      tasks: tasks.filter((t) => t.status === col.id),
    }));
  });

  ngOnInit(): void {
    this.tasksApi.getAll().subscribe({
      next: (tasks) => {
        this.allTasks.set(tasks);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onTaskDropped(event: CdkDragDrop<Task[]>, targetStatus: TaskStatus): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      const task = event.previousContainer.data[event.previousIndex];
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );

      this.tasksApi.move(task.id, { status: targetStatus }).subscribe({
        next: (updated) => {
          this.allTasks.update((tasks) =>
            tasks.map((t) => (t.id === updated.id ? updated : t)),
          );
        },
      });
    }
  }

  getPriorityColor(priority: string): string {
    const colors: Record<string, string> = {
      urgent: '#ef4444',
      high: '#f97316',
      medium: '#eab308',
      low: '#6b7280',
    };
    return colors[priority] ?? '#6b7280';
  }

  openCreateDialog(): void {
    const ref = this.dialog.open(CreateTaskDialogComponent, { width: '480px' });
    ref.afterClosed().subscribe((data: CreateTaskDto | undefined) => {
      if (!data) return;
      this.tasksApi.create(data).subscribe({
        next: (task) => this.allTasks.update((ts) => [...ts, task]),
      });
    });
  }
}
