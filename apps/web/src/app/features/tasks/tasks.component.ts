import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DatePipe, NgClass } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import type { Task } from '@overthinking/domain';
import { TasksApiService, type CreateTaskDto } from '../../data-access/api-clients/tasks-api.service';
import { CreateTaskDialogComponent } from './create-task-dialog.component';
import { PlanService } from '../../core/services/plan.service';

@Component({
  selector: 'app-tasks',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, NgClass],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <div class="page-title">Tasks</div>
          <div class="page-subtitle">{{ tasks().length }} tasks total</div>
        </div>
        <div class="page-actions">
          <button class="btn btn-primary" (click)="openCreateDialog()"
            [disabled]="!canAddTask()"
            [title]="canAddTask() ? '' : 'Free plan: 25 active tasks max. Upgrade to Premium.'">
            <span class="material-symbols-outlined" style="font-size:16px">add</span>
            New Task
          </button>
        </div>
      </div>

      @if (loading()) {
        <div class="empty-state">
          <span class="material-symbols-outlined empty-icon" style="animation:spin 0.7s linear infinite">progress_activity</span>
        </div>
      } @else if (tasks().length === 0) {
        <div class="empty-state">
          <span class="material-symbols-outlined empty-icon">task_alt</span>
          <div class="empty-title">No tasks yet</div>
          <div class="empty-text">What needs doing? Add it here.</div>
          <button class="btn btn-primary" style="margin-top:12px" (click)="openCreateDialog()">
            <span class="material-symbols-outlined" style="font-size:16px">add</span>
            Create Task
          </button>
        </div>
      } @else {
        <div class="tasks-list">
          @for (task of tasks(); track task.id) {
            <div class="task-item card">
              <div class="task-priority-bar priority-{{ task.priority }}"></div>
              <div class="task-body">
                <div class="task-main">
                  <span class="task-title">{{ task.title }}</span>
                  @if (task.description) {
                    <span class="task-desc">{{ task.description }}</span>
                  }
                </div>
                <div class="task-meta">
                  <span class="badge" [ngClass]="priorityBadge(task.priority)">{{ task.priority }}</span>
                  <span class="badge" [ngClass]="statusBadge(task.status)">{{ task.status }}</span>
                  @if (task.dueDate) {
                    <span class="badge badge-neutral">
                      <span class="material-symbols-outlined" style="font-size:11px">schedule</span>
                      {{ task.dueDate | date:'MMM d' }}
                    </span>
                  }
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .tasks-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .task-item {
      display: flex;
      overflow: hidden;
      transition: box-shadow var(--t);

      &:hover { box-shadow: var(--sh-sm); }
    }

    .task-priority-bar {
      width: 4px;
      flex-shrink: 0;
      border-radius: 0;

      &.priority-urgent { background: var(--red); }
      &.priority-high   { background: var(--orange); }
      &.priority-medium { background: oklch(0.75 0.13 85); }
      &.priority-low    { background: var(--border-2); }
    }

    .task-body {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 11px 14px;
      flex: 1;
      min-width: 0;
    }

    .task-main {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .task-title {
      font-size: 13.5px;
      font-weight: 500;
      color: var(--text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .task-desc {
      font-size: 12px;
      color: var(--text-3);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .task-meta {
      display: flex;
      align-items: center;
      gap: 5px;
      flex-shrink: 0;
    }
  `],
})
export class TasksComponent implements OnInit {
  private readonly tasksApi = inject(TasksApiService);
  private readonly dialog = inject(MatDialog);
  private readonly planService = inject(PlanService);

  readonly tasks = signal<Task[]>([]);
  readonly loading = signal(true);

  readonly canAddTask = computed(() =>
    this.planService.canAddTask(this.tasks().filter(t => t.status !== 'done').length)
  );

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading.set(true);
    this.tasksApi.getAll().subscribe({
      next: (tasks) => { this.tasks.set(tasks); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  openCreateDialog(): void {
    this.dialog.open(CreateTaskDialogComponent, { width: '480px', maxWidth: '95vw' })
      .afterClosed().subscribe((data: CreateTaskDto | undefined) => {
        if (!data) return;
        this.tasksApi.create(data).subscribe({
          next: (task) => this.tasks.update(ts => [...ts, task]),
        });
      });
  }

  priorityBadge(p: string): string {
    const map: Record<string, string> = { urgent: 'badge-red', high: 'badge-orange', medium: 'badge-blue', low: 'badge-neutral' };
    return map[p] ?? 'badge-neutral';
  }

  statusBadge(s: string): string {
    const map: Record<string, string> = { backlog: 'badge-neutral', todo: 'badge-blue', doing: 'badge-green', review: 'badge-orange', done: 'badge-neutral' };
    return map[s] ?? 'badge-neutral';
  }
}
