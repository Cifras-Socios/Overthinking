import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import type { Task } from '@overthinking/domain';
import { TasksApiService, type CreateTaskDto } from '../../data-access/api-clients/tasks-api.service';
import { CreateTaskDialogComponent } from './create-task-dialog.component';

@Component({
  selector: 'app-tasks',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule,
  ],
  template: `
    <div class="tasks-container">
      <div class="page-header">
        <div class="page-title">
          <mat-icon>task_alt</mat-icon>
          <h1>Tasks</h1>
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
      } @else if (tasks().length === 0) {
        <div class="empty-state">
          <mat-icon class="empty-icon">task_alt</mat-icon>
          <h3>No tasks yet</h3>
          <p>Create your first task to get started</p>
        </div>
      } @else {
        <div class="tasks-list">
          @for (task of tasks(); track task.id) {
            <mat-card appearance="outlined" class="task-card">
              <mat-card-content>
                <div class="task-row">
                  <div class="task-info">
                    <span class="task-title">{{ task.title }}</span>
                    @if (task.description) {
                      <span class="task-desc">{{ task.description }}</span>
                    }
                  </div>
                  <div class="task-badges">
                    <span class="priority-badge priority-{{ task.priority }}">{{ task.priority }}</span>
                    <span class="status-badge status-{{ task.status }}">{{ task.status }}</span>
                    @if (task.dueDate) {
                      <span class="due-date">
                        <mat-icon class="due-icon">schedule</mat-icon>
                        {{ task.dueDate | date:'MMM d' }}
                      </span>
                    }
                  </div>
                </div>
              </mat-card-content>
            </mat-card>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
    .tasks-container {
      max-width: 800px;
      margin: 0 auto;
      color: var(--ot-on-surface);
      font-family: var(--ot-font);
    }

    .page-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 32px;
    }

    .page-title {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .page-title h1 { margin: 0; font-size: 28px; font-weight: 700; }
    .page-title mat-icon { font-size: 28px; width: 28px; height: 28px; color: var(--ot-primary); }

    .loading-state, .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 64px;
      gap: 16px;
      text-align: center;
    }

    .empty-icon { font-size: 64px; width: 64px; height: 64px; opacity: 0.3; }

    .tasks-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .task-card {
      border-radius: 8px !important;
      transition: box-shadow 0.2s;
    }

    .task-card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.2) !important; }

    .task-card mat-card-content { padding: 12px 16px !important; }

    .task-row {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .task-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .task-title { font-size: 14px; font-weight: 500; }
    .task-desc { font-size: 12px; opacity: 0.6; }

    .task-badges {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }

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

    .status-backlog { background: rgba(107, 114, 128, 0.2); color: #9ca3af; }
    .status-todo { background: rgba(99, 102, 241, 0.2); color: #818cf8; }
    .status-doing { background: rgba(34, 197, 94, 0.2); color: #4ade80; }
    .status-review { background: rgba(249, 115, 22, 0.2); color: #fb923c; }
    .status-done { background: rgba(107, 114, 128, 0.15); color: #9ca3af; }

    .due-date {
      display: flex;
      align-items: center;
      gap: 2px;
      font-size: 11px;
      opacity: 0.6;
    }

    .due-icon {
      font-size: 12px;
      width: 12px;
      height: 12px;
    }
  `,
  ],
})
export class TasksComponent implements OnInit {
  private readonly tasksApi = inject(TasksApiService);
  private readonly dialog = inject(MatDialog);

  readonly tasks = signal<Task[]>([]);
  readonly loading = signal(true);

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading.set(true);
    this.tasksApi.getAll().subscribe({
      next: (tasks) => {
        this.tasks.set(tasks);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  openCreateDialog(): void {
    const ref = this.dialog.open(CreateTaskDialogComponent, { width: '480px' });
    ref.afterClosed().subscribe((data: CreateTaskDto | undefined) => {
      if (!data) return;
      this.tasksApi.create(data).subscribe({
        next: (task) => this.tasks.update((ts) => [...ts, task]),
      });
    });
  }
}
