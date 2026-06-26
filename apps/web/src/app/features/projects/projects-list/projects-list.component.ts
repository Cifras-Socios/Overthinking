import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
  computed,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import type { Project } from '@overthinking/domain';
import { ProjectsApiService, type CreateProjectDto } from '../../../data-access/api-clients/projects-api.service';
import { CreateProjectDialogComponent } from './create-project-dialog.component';
import { PlanService } from '../../../core/services/plan.service';

type FilterStatus = 'active' | 'paused' | 'archived';

@Component({
  selector: 'app-projects-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <div class="page-title">Projects</div>
          <div class="page-subtitle">{{ allProjects().length }} projects</div>
        </div>
        <div class="page-actions">
          <button class="btn btn-icon btn-ghost" (click)="toggleSearch()" title="Search">
            <span class="material-symbols-outlined" style="font-size:18px">search</span>
          </button>
          <button class="btn btn-primary" (click)="openCreateDialog()"
            [disabled]="!canAddProject()"
            [title]="canAddProject() ? '' : 'Free plan: 1 project max. Upgrade to Premium.'">
            <span class="material-symbols-outlined" style="font-size:16px">add</span>
            New Project
          </button>
        </div>
      </div>

      @if (showSearch()) {
        <div class="search-row">
          <span class="material-symbols-outlined" style="font-size:16px;color:var(--text-3)">search</span>
          <input class="search-inline" placeholder="Search projects…" [(ngModel)]="searchQuery" autofocus />
          @if (searchQuery) {
            <button class="btn btn-ghost btn-icon" (click)="clearSearch()">
              <span class="material-symbols-outlined" style="font-size:16px">close</span>
            </button>
          }
        </div>
      }

      <div class="chips-row">
        <button class="chip" [class.active]="activeFilter() === 'active'"   (click)="setFilter('active')">Active</button>
        <button class="chip" [class.active]="activeFilter() === 'paused'"   (click)="setFilter('paused')">Paused</button>
        <button class="chip" [class.active]="activeFilter() === 'archived'" (click)="setFilter('archived')">Archived</button>
      </div>

      @if (loading()) {
        <div class="empty-state">
          <span class="material-symbols-outlined empty-icon" style="animation:spin 0.7s linear infinite">progress_activity</span>
        </div>
      } @else if (filteredProjects().length === 0) {
        <div class="empty-state">
          <span class="material-symbols-outlined empty-icon">folder_off</span>
          <div class="empty-title">No projects</div>
          <div class="empty-text">Group notes and tasks into a project.</div>
          <button class="btn btn-primary" style="margin-top:12px" (click)="openCreateDialog()">
            <span class="material-symbols-outlined" style="font-size:16px">add</span>
            New Project
          </button>
        </div>
      } @else {
        <div class="projects-list">
          @for (project of filteredProjects(); track project.id) {
            <div class="project-row card card-hover" (click)="openProject(project)">
              <div class="status-dot" [style.background]="statusColor(project.status)"></div>
              <div class="project-content">
                <span class="project-name">{{ project.name }}</span>
                <div class="project-meta">
                  <span class="status-text">{{ project.status }}</span>
                  <span class="meta-sep">·</span>
                  <span>Updated {{ relativeTime(project.updatedAt) }}</span>
                </div>
              </div>
              <span class="material-symbols-outlined chevron-icon">chevron_right</span>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .search-row {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 11px;
      height: 36px;
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: var(--r-sm);
      margin-bottom: 12px;
      transition: border-color var(--t), box-shadow var(--t);

      &:focus-within {
        border-color: var(--accent);
        box-shadow: 0 0 0 3px var(--accent-s);
      }
    }

    .search-inline {
      flex: 1;
      background: none;
      border: none;
      outline: none;
      font-family: inherit;
      font-size: 13px;
      color: var(--text);
      &::placeholder { color: var(--text-3); }
    }

    .projects-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .project-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 13px 15px;
    }

    .status-dot {
      width: 8px;
      height: 8px;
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
      font-size: 14px;
      font-weight: 600;
      color: var(--text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .project-meta {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 12px;
      color: var(--text-3);
    }

    .meta-sep { opacity: 0.5; }

    .status-text { text-transform: capitalize; }

    .chevron-icon {
      font-size: 16px;
      color: var(--text-3);
      flex-shrink: 0;
      opacity: 0;
      transition: opacity var(--t);
    }

    .project-row:hover .chevron-icon { opacity: 1; }
  `],
})
export class ProjectsListComponent implements OnInit {
  private readonly projectsApi = inject(ProjectsApiService);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly planService = inject(PlanService);

  readonly allProjects = signal<Project[]>([]);
  readonly loading = signal(true);
  readonly activeFilter = signal<FilterStatus>('active');
  readonly showSearch = signal(false);
  searchQuery = '';

  readonly canAddProject = computed(() =>
    this.planService.canAddProject(this.allProjects().length)
  );

  readonly filteredProjects = computed(() => {
    const filter = this.activeFilter();
    const query = this.searchQuery.toLowerCase();
    return this.allProjects().filter(p =>
      p.status === filter && (!query || p.name.toLowerCase().includes(query))
    );
  });

  ngOnInit(): void {
    this.loading.set(true);
    this.projectsApi.getAll().subscribe({
      next: (projects) => { this.allProjects.set(projects); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  setFilter(filter: FilterStatus): void { this.activeFilter.set(filter); }

  toggleSearch(): void {
    this.showSearch.update(v => !v);
    if (!this.showSearch()) this.searchQuery = '';
  }

  clearSearch(): void { this.searchQuery = ''; }

  statusColor(status: string): string {
    const map: Record<string, string> = { active: 'var(--green)', paused: 'var(--orange)', archived: 'var(--text-3)', completed: 'var(--accent)' };
    return map[status] ?? 'var(--text-3)';
  }

  relativeTime(date: Date | string): string {
    const diff = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
    if (diff < 1) return 'just now';
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    if (diff < 2880) return 'yesterday';
    return `${Math.floor(diff / 1440)}d ago`;
  }

  openProject(project: Project): void { this.router.navigate(['/app/projects', project.id]); }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  getCount(project: Project, key: string): number | null {
    const val = (project as any)[key];
    return val != null ? val : null;
  }

  openCreateDialog(): void {
    this.dialog.open(CreateProjectDialogComponent, { width: '440px', maxWidth: '95vw' })
      .afterClosed().subscribe((data: CreateProjectDto | undefined) => {
        if (!data) return;
        this.projectsApi.create(data).subscribe({ next: (p) => this.allProjects.update(ps => [...ps, p]) });
      });
  }
}
