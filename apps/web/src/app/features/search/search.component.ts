import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  OnDestroy,
  inject,
  signal,
  computed,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import type { Note, Task, Project } from '@overthinking/domain';
import { db } from '../../data-access/local-db/db';
import { AuthService } from '../../core/auth/auth.service';

type EntityFilter = 'all' | 'notes' | 'tasks' | 'projects';

interface SearchResult {
  id: string;
  type: 'note' | 'task' | 'project';
  title: string;
  preview: string;
  route: string[];
}

@Component({
  selector: 'app-search',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div style="flex:1">
          <div class="search-input-row">
            <span class="material-symbols-outlined" style="font-size:20px;color:var(--text-3)">search</span>
            <input
              class="search-main-input"
              placeholder="Search everything…"
              [(ngModel)]="query"
              (ngModelChange)="onQueryChange($event)"
              autofocus
            />
            @if (query) {
              <button class="btn btn-ghost btn-icon btn-sm" (click)="clearQuery()">
                <span class="material-symbols-outlined" style="font-size:16px">close</span>
              </button>
            }
          </div>
        </div>
      </div>

      <div class="chips-row">
        <button class="chip" [class.active]="entityFilter() === 'all'"      (click)="entityFilter.set('all')">
          All <span style="color:var(--text-3);font-size:11px">({{ allResults().length }})</span>
        </button>
        <button class="chip" [class.active]="entityFilter() === 'notes'"    (click)="entityFilter.set('notes')">
          Notes <span style="color:var(--text-3);font-size:11px">({{ noteResults().length }})</span>
        </button>
        <button class="chip" [class.active]="entityFilter() === 'tasks'"    (click)="entityFilter.set('tasks')">
          Tasks <span style="color:var(--text-3);font-size:11px">({{ taskResults().length }})</span>
        </button>
        <button class="chip" [class.active]="entityFilter() === 'projects'" (click)="entityFilter.set('projects')">
          Projects <span style="color:var(--text-3);font-size:11px">({{ projectResults().length }})</span>
        </button>
      </div>

      @if (!query) {
        <div class="empty-state">
          <span class="material-symbols-outlined empty-icon">search</span>
          <div class="empty-title">Search your knowledge</div>
          <div class="empty-text">Find notes, tasks and projects by keyword</div>
        </div>
      } @else if (searching()) {
        <div class="empty-state">
          <span class="material-symbols-outlined empty-icon" style="animation:spin 0.7s linear infinite">progress_activity</span>
        </div>
      } @else if (visibleResults().length === 0) {
        <div class="empty-state">
          <span class="material-symbols-outlined empty-icon">search_off</span>
          <div class="empty-title">No results</div>
          <div class="empty-text">Try different keywords</div>
        </div>
      } @else {
        <div class="results-list">
          @for (result of visibleResults(); track result.id) {
            <div class="result-item card card-hover" (click)="navigate(result)">
              <div class="result-icon">
                <span class="material-symbols-outlined" style="font-size:16px;color:var(--accent)">
                  {{ result.type === 'note' ? 'description' : result.type === 'task' ? 'task_alt' : 'folder' }}
                </span>
              </div>
              <div class="result-body">
                <div class="result-title" [innerHTML]="highlight(result.title)"></div>
                @if (result.preview) {
                  <div class="result-preview" [innerHTML]="highlight(result.preview)"></div>
                }
              </div>
              <span class="badge badge-neutral result-type">{{ result.type }}</span>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .search-input-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 0 14px;
      height: 44px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--r-md);
      transition: border-color var(--t), box-shadow var(--t);

      &:focus-within {
        border-color: var(--accent);
        box-shadow: 0 0 0 3px var(--accent-s);
      }
    }

    .search-main-input {
      flex: 1;
      background: none;
      border: none;
      outline: none;
      font-family: inherit;
      font-size: 15px;
      color: var(--text);
      &::placeholder { color: var(--text-3); }
    }

    .results-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .result-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      cursor: pointer;
    }

    .result-icon {
      width: 32px;
      height: 32px;
      border-radius: var(--r-sm);
      background: color-mix(in oklch, var(--accent) 8%, transparent);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .result-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .result-title {
      font-size: 13.5px;
      font-weight: 500;
      color: var(--text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;

      :global(mark) {
        background: color-mix(in oklch, var(--accent) 25%, transparent);
        color: var(--accent);
        border-radius: 2px;
        padding: 0 2px;
      }
    }

    .result-preview {
      font-size: 12px;
      color: var(--text-3);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;

      :global(mark) {
        background: color-mix(in oklch, var(--accent) 25%, transparent);
        color: var(--accent);
        border-radius: 2px;
        padding: 0 2px;
      }
    }

    .result-type { flex-shrink: 0; text-transform: capitalize; }
  `],
})
export class SearchComponent implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);
  private sub?: Subscription;

  query = '';
  readonly searching = signal(false);
  readonly entityFilter = signal<EntityFilter>('all');

  readonly noteResults = signal<SearchResult[]>([]);
  readonly taskResults = signal<SearchResult[]>([]);
  readonly projectResults = signal<SearchResult[]>([]);

  readonly allResults = computed(() => [...this.noteResults(), ...this.taskResults(), ...this.projectResults()]);

  readonly visibleResults = computed(() => {
    switch (this.entityFilter()) {
      case 'notes':    return this.noteResults();
      case 'tasks':    return this.taskResults();
      case 'projects': return this.projectResults();
      default:         return this.allResults();
    }
  });

  ngOnInit(): void {
    this.sub = this.route.queryParams.subscribe(params => {
      const q = params['q'] ?? '';
      this.query = q;
      if (q) this.runSearch(q);
    });
  }

  ngOnDestroy(): void { this.sub?.unsubscribe(); }

  onQueryChange(q: string): void {
    this.router.navigate([], { queryParams: { q: q || null }, queryParamsHandling: 'merge', replaceUrl: true });
    if (q) this.runSearch(q);
    else { this.noteResults.set([]); this.taskResults.set([]); this.projectResults.set([]); }
  }

  clearQuery(): void { this.onQueryChange(''); }

  private async runSearch(q: string): Promise<void> {
    this.searching.set(true);
    const lq = q.toLowerCase();

    const matches = (text: string) => text.toLowerCase().includes(lq);

    const [allNotes, allTasks, allProjects] = await Promise.all([
      db.notes.filter(n => matches(n.content) || matches(n.title ?? '') || (n.tags ?? []).some(t => matches(t))).toArray(),
      db.tasks.filter(t => matches(t.title) || matches(t.description ?? '')).toArray(),
      db.projects.filter(p => matches(p.name) || matches(p.description ?? '')).toArray(),
    ]);

    this.noteResults.set(allNotes.slice(0, 50).map(n => ({
      id: n.id,
      type: 'note' as const,
      title: n.title || n.content.slice(0, 60),
      preview: n.content.slice(0, 100),
      route: ['/app/inbox'],
    })));

    this.taskResults.set(allTasks.slice(0, 50).map(t => ({
      id: t.id,
      type: 'task' as const,
      title: t.title,
      preview: t.description ?? '',
      route: ['/app/tasks'],
    })));

    this.projectResults.set(allProjects.slice(0, 30).map(p => ({
      id: p.id,
      type: 'project' as const,
      title: p.name,
      preview: p.description ?? '',
      route: ['/app/projects', p.id],
    })));

    this.searching.set(false);
  }

  highlight(text: string): string {
    if (!this.query) return text;
    const escaped = this.query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return text.replace(new RegExp(`(${escaped})`, 'gi'), '<mark>$1</mark>');
  }

  navigate(result: SearchResult): void {
    this.router.navigate(result.route);
  }
}
