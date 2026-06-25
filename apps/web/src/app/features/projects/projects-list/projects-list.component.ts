import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import type { Project } from '@overthinking/domain';
import { ProjectsApiService, type CreateProjectDto } from '../../../data-access/api-clients/projects-api.service';
import { CreateProjectDialogComponent } from './create-project-dialog.component';

type FilterStatus = 'active' | 'paused' | 'archived';

@Component({
  selector: 'app-projects-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  template: `
    <div class="projects-container">
      <div class="page-header">
        <div class="page-title">
          <mat-icon>folder</mat-icon>
          <h1>Projects</h1>
        </div>
        <div class="header-actions">
          <!-- Search toggle -->
          <button mat-icon-button (click)="toggleSearch()" matTooltip="Search">
            <mat-icon>search</mat-icon>
          </button>
          <button mat-raised-button color="primary" (click)="openCreateDialog()">
            <mat-icon>add</mat-icon>
            New Project
          </button>
        </div>
      </div>

      <!-- Search input -->
      @if (showSearch()) {
        <div class="search-bar">
          <mat-icon>search</mat-icon>
          <input
            class="search-input"
            placeholder="Search projects..."
            [(ngModel)]="searchQuery"
            (ngModelChange)="onSearchChange($event)"
            autofocus
          />
          @if (searchQuery) {
            <button mat-icon-button (click)="clearSearch()">
              <mat-icon>close</mat-icon>
            </button>
          }
        </div>
      }

      <!-- Filter chips -->
      <div class="filter-chips">
        <button
          class="filter-chip"
          [class.active]="activeFilter() === 'active'"
          (click)="setFilter('active')"
        >Active</button>
        <button
          class="filter-chip"
          [class.active]="activeFilter() === 'paused'"
          (click)="setFilter('paused')"
        >Paused</button>
        <button
          class="filter-chip"
          [class.active]="activeFilter() === 'archived'"
          (click)="setFilter('archived')"
        >Archived</button>
      </div>

      @if (loading()) {
        <div class="loading-state">
          <mat-progress-spinner diameter="48" mode="indeterminate" />
        </div>
      } @else if (filteredProjects().length === 0) {
        <div class="empty-state">
          <div class="empty-icon-wrap">
            <mat-icon>folder_off</mat-icon>
          </div>
          <h3>No projects yet</h3>
          <p>Create your first project to organize your notes and tasks</p>
          <button mat-raised-button color="primary" (click)="openCreateDialog()">
            <mat-icon>add</mat-icon>
            Create your first project
          </button>
        </div>
      } @else {
        <div class="projects-list">
          @for (project of filteredProjects(); track project.id) {
            <div class="project-row" (click)="openProject(project)">
              <!-- Status dot -->
              <div class="status-dot" [style.background]="getStatusColor(project.status)"></div>

              <!-- Main content -->
              <div class="project-content">
                <span class="project-name">{{ project.name }}</span>
                <div class="project-meta">
                  @if (getCount(project, 'notesCount') != null) {
                    <span>{{ getCount(project, 'notesCount') }} notes</span>
                    <span class="meta-dot"></span>
                  }
                  @if (getCount(project, 'tasksCount') != null) {
                    <span>{{ getCount(project, 'tasksCount') }} tasks</span>
                    <span class="meta-dot"></span>
                  }
                  @if (getCount(project, 'canvasSessionsCount') != null) {
                    <span>{{ getCount(project, 'canvasSessionsCount') }} canvas</span>
                  }
                  @if (getCount(project, 'notesCount') == null) {
                    <span class="status-text status-{{ project.status }}">{{ project.status }}</span>
                  }
                </div>
              </div>

              <!-- Right side -->
              <div class="project-right">
                <span class="project-updated">{{ relativeTime(project.updatedAt) }}</span>
                <mat-icon class="chevron-icon">chevron_right</mat-icon>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
    .projects-container {
      max-width: 768px;
      margin: 0 auto;
      color: var(--ot-on-surface);
      font-family: var(--ot-font);
    }

    .page-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }

    .page-title {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .page-title h1 { margin: 0; font-size: 24px; font-weight: 700; }
    .page-title mat-icon { font-size: 28px; width: 28px; height: 28px; color: var(--ot-primary); }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    /* Search bar */
    .search-bar {
      display: flex;
      align-items: center;
      gap: 8px;
      background: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 8px;
      padding: 4px 12px;
      margin-bottom: 16px;
    }

    .search-bar mat-icon { color: var(--ot-on-surface-variant); font-size: 18px; width: 18px; height: 18px; }

    .search-input {
      flex: 1;
      background: transparent;
      border: none;
      outline: none;
      color: inherit;
      font-size: 14px;
      padding: 6px 0;
    }

    /* Filter chips */
    .filter-chips {
      display: flex;
      gap: 8px;
      margin-bottom: 24px;
      overflow-x: auto;
      padding-bottom: 4px;
    }

    .filter-chip {
      padding: 6px 16px;
      border-radius: 99px;
      font-size: 13px;
      font-weight: 500;
      border: 1px solid var(--ot-outline-variant);
      background: var(--ot-surface-container);
      color: var(--ot-on-surface-variant);
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.15s, color 0.15s;
    }

    .filter-chip.active {
      background: var(--ot-secondary-container);
      color: var(--ot-on-surface);
      border-color: var(--ot-outline-variant);
    }

    .filter-chip:hover:not(.active) {
      background: var(--ot-surface-container-high);
    }

    .loading-state, .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 64px;
      gap: 16px;
      text-align: center;
    }

    .empty-icon-wrap {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--ot-on-surface-variant);
    }

    .empty-icon-wrap mat-icon { font-size: 28px; width: 28px; height: 28px; }
    .empty-state h3 { margin: 0; font-size: 18px; font-weight: 600; }
    .empty-state p { margin: 0; opacity: 0.6; font-size: 14px; max-width: 280px; }

    /* Project list */
    .projects-list {
      display: flex;
      flex-direction: column;
    }

    .project-row {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 16px;
      margin-bottom: 12px;
      border: 1px solid var(--ot-outline-variant);
      border-radius: 8px;
      background: var(--ot-surface-container);
      cursor: pointer;
      transition: background 0.15s;
    }

    .project-row:hover {
      background: var(--ot-surface-container-high);
    }

    .project-row:hover .chevron-icon {
      opacity: 1;
    }

    .status-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .project-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
    }

    .project-name {
      font-size: 15px;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .project-meta {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      color: var(--ot-secondary);
    }

    .meta-dot {
      width: 3px;
      height: 3px;
      border-radius: 50%;
      background: var(--ot-outline-variant);
    }

    .status-text {
      font-size: 11px;
      font-weight: 600;
      text-transform: capitalize;
    }

    .status-active { color: #4ade80; }
    .status-paused { color: #fbbf24; }
    .status-archived { color: #9ca3af; }
    .status-completed { color: #818cf8; }

    .project-right {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 2px;
      flex-shrink: 0;
    }

    .project-updated {
      font-size: 11px;
      color: var(--ot-on-surface-variant);
      white-space: nowrap;
    }

    .chevron-icon {
      opacity: 0;
      transition: opacity 0.15s;
      color: var(--ot-on-surface-variant);
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
  `,
  ],
})
export class ProjectsListComponent implements OnInit {
  private readonly projectsApi = inject(ProjectsApiService);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);

  readonly allProjects = signal<Project[]>([]);
  readonly loading = signal(true);
  readonly activeFilter = signal<FilterStatus>('active');
  readonly showSearch = signal(false);
  searchQuery = '';

  readonly filteredProjects = computed(() => {
    const filter = this.activeFilter();
    const query = this.searchQuery.toLowerCase();
    return this.allProjects().filter((p) => {
      const matchesFilter = p.status === filter;
      const matchesSearch = !query || p.name.toLowerCase().includes(query);
      return matchesFilter && matchesSearch;
    });
  });

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.loading.set(true);
    this.projectsApi.getAll().subscribe({
      next: (projects) => {
        this.allProjects.set(projects);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  setFilter(filter: FilterStatus): void {
    this.activeFilter.set(filter);
  }

  toggleSearch(): void {
    this.showSearch.update((v) => !v);
    if (!this.showSearch()) {
      this.searchQuery = '';
    }
  }

  onSearchChange(_query: string): void {
    // triggers computed re-evaluation via closure
  }

  clearSearch(): void {
    this.searchQuery = '';
  }

  getStatusColor(status: string): string {
    const map: Record<string, string> = {
      active: '#34d399',
      paused: '#f59e0b',
      archived: '#888',
      completed: '#a78bfa',
    };
    return map[status] ?? '#888';
  }

  relativeTime(date: Date | string): string {
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return 'Updated just now';
    if (diffMin < 60) return `Updated ${diffMin}m ago`;
    if (diffHrs < 24) return `Updated ${diffHrs}h ago`;
    if (diffDays === 1) return 'Updated yesterday';
    if (diffDays < 7) return `Updated ${diffDays} days ago`;
    if (diffDays < 14) return 'Updated last week';
    return `Updated ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  }

  openProject(project: Project): void {
    this.router.navigate(['/app/projects', project.id]);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  getCount(project: Project, key: string): number | null {
    const val = (project as any)[key];
    return val != null ? val : null;
  }

  openCreateDialog(): void {
    const ref = this.dialog.open(CreateProjectDialogComponent, {
      width: '440px',
    });

    ref.afterClosed().subscribe((data: CreateProjectDto | undefined) => {
      if (!data) return;
      this.projectsApi.create(data).subscribe({
        next: (project) => {
          this.allProjects.update((ps) => [...ps, project]);
        },
      });
    });
  }
}
