import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
  computed,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import type { Note, Task } from '@overthinking/domain';
import { NotesRepository } from '../../data-access/repositories/notes.repository';
import { TasksApiService } from '../../data-access/api-clients/tasks-api.service';
import { AuthService } from '../../core/auth/auth.service';

type FilterOption = 'all' | 'notes' | 'tasks';

interface ArchiveItem {
  id: string;
  type: 'note' | 'task';
  title: string;
  preview: string;
  archivedAt: Date;
  raw: Note | Task;
}

@Component({
  selector: 'app-archive',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <div class="page-title">Archive</div>
          <div class="page-subtitle">{{ items().length }} archived items</div>
        </div>
      </div>

      <div class="chips-row">
        <button class="chip" [class.active]="filter() === 'all'"   (click)="filter.set('all')">All</button>
        <button class="chip" [class.active]="filter() === 'notes'" (click)="filter.set('notes')">Notes</button>
        <button class="chip" [class.active]="filter() === 'tasks'" (click)="filter.set('tasks')">Tasks</button>
      </div>

      @if (loading()) {
        <div class="empty-state">
          <span class="material-symbols-outlined empty-icon" style="animation:spin 0.7s linear infinite">progress_activity</span>
        </div>
      } @else if (filtered().length === 0) {
        <div class="empty-state">
          <span class="material-symbols-outlined empty-icon">inventory_2</span>
          <div class="empty-title">Archive is empty</div>
          <div class="empty-text">Items you archive will appear here</div>
        </div>
      } @else {
        <div class="archive-list">
          @for (item of filtered(); track item.id) {
            <div class="archive-item card">
              <div class="archive-item-icon">
                <span class="material-symbols-outlined" style="font-size:16px;color:var(--accent)">
                  {{ item.type === 'task' ? 'task_alt' : 'description' }}
                </span>
              </div>
              <div class="archive-item-body">
                <div class="archive-item-title">{{ item.title }}</div>
                @if (item.preview) {
                  <div class="archive-item-preview">{{ item.preview }}</div>
                }
                <div class="archive-item-date">Archived {{ item.archivedAt | date:'MMM d, yyyy' }}</div>
              </div>
              <div class="archive-item-actions">
                <button class="btn btn-ghost btn-xs" (click)="restore(item)" title="Restore">
                  <span class="material-symbols-outlined" style="font-size:15px">unarchive</span>
                  Restore
                </button>
                <button class="btn btn-ghost btn-xs danger-btn" (click)="deletePermanently(item)" title="Delete permanently">
                  <span class="material-symbols-outlined" style="font-size:15px">delete_forever</span>
                </button>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .archive-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .archive-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
    }

    .archive-item-icon {
      width: 34px;
      height: 34px;
      border-radius: var(--r-sm);
      background: color-mix(in oklch, var(--accent) 8%, transparent);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .archive-item-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .archive-item-title {
      font-size: 13.5px;
      font-weight: 500;
      color: var(--text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .archive-item-preview {
      font-size: 12px;
      color: var(--text-3);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .archive-item-date {
      font-size: 11px;
      color: var(--text-3);
      margin-top: 2px;
    }

    .archive-item-actions {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }

    .danger-btn { color: var(--red) !important; }
  `],
})
export class ArchiveComponent implements OnInit {
  private readonly notesRepo = inject(NotesRepository);
  private readonly tasksApi = inject(TasksApiService);
  private readonly authService = inject(AuthService);

  readonly items = signal<ArchiveItem[]>([]);
  readonly loading = signal(true);
  readonly filter = signal<FilterOption>('all');

  readonly filtered = computed(() => {
    const f = this.filter();
    const all = this.items();
    if (f === 'notes') return all.filter(i => i.type === 'note');
    if (f === 'tasks') return all.filter(i => i.type === 'task');
    return all;
  });

  async ngOnInit(): Promise<void> {
    await this.load();
  }

  private async load(): Promise<void> {
    this.loading.set(true);
    const userId = this.authService.currentUser()?.id ?? 'local';

    const [notes, tasksRes] = await Promise.allSettled([
      this.notesRepo.getByStatus(userId, 'archived'),
      new Promise<Task[]>((resolve) => this.tasksApi.getAll().subscribe({ next: resolve, error: () => resolve([]) })),
    ]);

    const archivedNotes: ArchiveItem[] = (notes.status === 'fulfilled' ? notes.value : []).map(n => ({
      id: n.id,
      type: 'note' as const,
      title: n.title || n.content.slice(0, 60),
      preview: n.content.slice(0, 100),
      archivedAt: new Date(n.updatedAt),
      raw: n,
    }));

    const allTasks = tasksRes.status === 'fulfilled' ? tasksRes.value : [];
    const archivedTasks: ArchiveItem[] = allTasks.filter(t => t.status === 'done').map(t => ({
      id: t.id,
      type: 'task' as const,
      title: t.title,
      preview: t.description ?? '',
      archivedAt: new Date(t.updatedAt),
      raw: t,
    }));

    this.items.set(
      [...archivedNotes, ...archivedTasks].sort((a, b) => b.archivedAt.getTime() - a.archivedAt.getTime())
    );
    this.loading.set(false);
  }

  async restore(item: ArchiveItem): Promise<void> {
    if (item.type === 'note') {
      await this.notesRepo.update(item.id, { status: 'loose' });
    }
    this.items.update(all => all.filter(i => i.id !== item.id));
  }

  async deletePermanently(item: ArchiveItem): Promise<void> {
    if (item.type === 'note') {
      await this.notesRepo.delete(item.id);
    }
    this.items.update(all => all.filter(i => i.id !== item.id));
  }
}
