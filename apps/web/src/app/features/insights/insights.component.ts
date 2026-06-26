import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  signal,
  computed,
} from '@angular/core';
import { db } from '../../data-access/local-db/db';

interface Stats {
  totalNotes: number;
  totalTasks: number;
  doneTasks: number;
  activeProjects: number;
  audioNotes: number;
  canvasSessions: number;
  notesThisWeek: number;
  tasksCompletedThisWeek: number;
  notesByType: Record<string, number>;
  tasksByPriority: Record<string, number>;
  tasksByStatus: Record<string, number>;
}

@Component({
  selector: 'app-insights',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <div class="page-title">Insights</div>
          <div class="page-subtitle">Your productivity stats</div>
        </div>
      </div>

      @if (loading()) {
        <div class="empty-state">
          <span class="material-symbols-outlined empty-icon" style="animation:spin 0.7s linear infinite">progress_activity</span>
        </div>
      } @else {
        <!-- Overview stats -->
        <div class="stat-grid">
          <div class="stat-card">
            <span class="stat-num" style="color:var(--accent)">{{ stats().totalNotes }}</span>
            <span class="stat-lbl">Total Notes</span>
            <span class="material-symbols-outlined stat-bg">description</span>
          </div>
          <div class="stat-card">
            <span class="stat-num" style="color:var(--green)">{{ stats().doneTasks }}</span>
            <span class="stat-lbl">Tasks Done</span>
            <span class="material-symbols-outlined stat-bg">task_alt</span>
          </div>
          <div class="stat-card">
            <span class="stat-num" style="color:var(--orange)">{{ stats().activeProjects }}</span>
            <span class="stat-lbl">Active Projects</span>
            <span class="material-symbols-outlined stat-bg">folder_open</span>
          </div>
          <div class="stat-card">
            <span class="stat-num" style="color:var(--purple)">{{ stats().audioNotes }}</span>
            <span class="stat-lbl">Audio Notes</span>
            <span class="material-symbols-outlined stat-bg">mic</span>
          </div>
          <div class="stat-card">
            <span class="stat-num" style="color:var(--accent)">{{ stats().canvasSessions }}</span>
            <span class="stat-lbl">Canvas Sessions</span>
            <span class="material-symbols-outlined stat-bg">draw</span>
          </div>
          <div class="stat-card">
            <span class="stat-num" style="color:var(--accent)">{{ stats().notesThisWeek }}</span>
            <span class="stat-lbl">Notes This Week</span>
            <span class="material-symbols-outlined stat-bg">trending_up</span>
          </div>
        </div>

        <div class="sections-grid">
          <!-- Notes by type -->
          <section class="insight-section card card-pad">
            <div class="section-title">Notes by Type</div>
            <div class="bar-list">
              @for (entry of noteTypeEntries(); track entry.key) {
                <div class="bar-row">
                  <span class="bar-label">{{ entry.key }}</span>
                  <div class="bar-track">
                    <div class="bar-fill" [style.width.%]="entry.pct" [style.background]="entry.color"></div>
                  </div>
                  <span class="bar-count">{{ entry.value }}</span>
                </div>
              }
            </div>
          </section>

          <!-- Tasks by priority -->
          <section class="insight-section card card-pad">
            <div class="section-title">Tasks by Priority</div>
            <div class="bar-list">
              @for (entry of taskPriorityEntries(); track entry.key) {
                <div class="bar-row">
                  <span class="bar-label">{{ entry.key }}</span>
                  <div class="bar-track">
                    <div class="bar-fill" [style.width.%]="entry.pct" [style.background]="entry.color"></div>
                  </div>
                  <span class="bar-count">{{ entry.value }}</span>
                </div>
              }
            </div>
          </section>

          <!-- Tasks by status -->
          <section class="insight-section card card-pad">
            <div class="section-title">Tasks by Status</div>
            <div class="status-chips">
              @for (entry of taskStatusEntries(); track entry.key) {
                <div class="status-chip" [style.border-color]="entry.color">
                  <span class="status-chip-count" [style.color]="entry.color">{{ entry.value }}</span>
                  <span class="status-chip-lbl">{{ entry.key }}</span>
                </div>
              }
            </div>
          </section>

          <!-- This week -->
          <section class="insight-section card card-pad">
            <div class="section-title">This Week</div>
            <div class="week-stats">
              <div class="week-stat">
                <span class="week-num" style="color:var(--accent)">{{ stats().notesThisWeek }}</span>
                <span class="week-lbl">notes created</span>
              </div>
              <div class="week-divider"></div>
              <div class="week-stat">
                <span class="week-num" style="color:var(--green)">{{ stats().tasksCompletedThisWeek }}</span>
                <span class="week-lbl">tasks completed</span>
              </div>
            </div>
          </section>
        </div>
      }
    </div>
  `,
  styles: [`
    .stat-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 12px;
      margin-bottom: 20px;
    }

    .stat-card {
      position: relative;
      overflow: hidden;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--r-md);
      padding: 16px 14px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .stat-num {
      font-size: 32px;
      font-weight: 700;
      line-height: 1;
      position: relative;
      z-index: 1;
    }

    .stat-lbl {
      font-size: 12px;
      color: var(--text-3);
      position: relative;
      z-index: 1;
    }

    .stat-bg {
      position: absolute;
      top: 8px;
      right: 8px;
      font-size: 44px;
      opacity: 0.07;
      color: var(--text);
    }

    .sections-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    @media (max-width: 640px) {
      .sections-grid { grid-template-columns: 1fr; }
    }

    .insight-section { display: flex; flex-direction: column; gap: 12px; }

    .section-title {
      font-size: 13px;
      font-weight: 600;
      color: var(--text-2);
    }

    .bar-list { display: flex; flex-direction: column; gap: 8px; }

    .bar-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .bar-label {
      font-size: 12px;
      color: var(--text-3);
      text-transform: capitalize;
      width: 60px;
      flex-shrink: 0;
    }

    .bar-track {
      flex: 1;
      height: 6px;
      background: var(--surface-3);
      border-radius: 3px;
      overflow: hidden;
    }

    .bar-fill {
      height: 100%;
      border-radius: 3px;
      transition: width 0.4s ease;
      min-width: 4px;
    }

    .bar-count {
      font-size: 11.5px;
      color: var(--text-3);
      width: 24px;
      text-align: right;
      flex-shrink: 0;
    }

    .status-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .status-chip {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 8px 14px;
      border: 1px solid var(--border);
      border-radius: var(--r-sm);
      min-width: 64px;
    }

    .status-chip-count {
      font-size: 22px;
      font-weight: 700;
      line-height: 1;
    }

    .status-chip-lbl {
      font-size: 11px;
      color: var(--text-3);
      text-transform: capitalize;
      margin-top: 3px;
    }

    .week-stats {
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 8px 0;
    }

    .week-stat {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      flex: 1;
    }

    .week-num {
      font-size: 36px;
      font-weight: 700;
      line-height: 1;
    }

    .week-lbl { font-size: 12px; color: var(--text-3); }

    .week-divider {
      width: 1px;
      height: 50px;
      background: var(--border);
    }
  `],
})
export class InsightsComponent implements OnInit {
  readonly loading = signal(true);
  readonly stats = signal<Stats>({
    totalNotes: 0, totalTasks: 0, doneTasks: 0, activeProjects: 0, audioNotes: 0,
    canvasSessions: 0, notesThisWeek: 0, tasksCompletedThisWeek: 0,
    notesByType: {}, tasksByPriority: {}, tasksByStatus: {},
  });

  readonly noteTypeEntries = computed(() => {
    const map = this.stats().notesByType;
    const total = Object.values(map).reduce((a, b) => a + b, 0) || 1;
    const colorMap: Record<string, string> = { note: 'var(--accent)', idea: 'var(--orange)', todo: 'var(--green)' };
    return Object.entries(map).map(([key, value]) => ({
      key, value, pct: Math.round((value / total) * 100), color: colorMap[key] ?? 'var(--accent)',
    }));
  });

  readonly taskPriorityEntries = computed(() => {
    const map = this.stats().tasksByPriority;
    const total = Object.values(map).reduce((a, b) => a + b, 0) || 1;
    const colorMap: Record<string, string> = { urgent: 'var(--red)', high: 'var(--orange)', medium: 'oklch(0.75 0.13 85)', low: 'var(--border-2)' };
    return Object.entries(map).map(([key, value]) => ({
      key, value, pct: Math.round((value / total) * 100), color: colorMap[key] ?? 'var(--accent)',
    }));
  });

  readonly taskStatusEntries = computed(() => {
    const map = this.stats().tasksByStatus;
    const colorMap: Record<string, string> = { backlog: 'var(--text-3)', todo: 'var(--accent)', doing: 'var(--green)', review: 'var(--orange)', done: 'var(--green)' };
    return Object.entries(map).map(([key, value]) => ({
      key, value, color: colorMap[key] ?? 'var(--text-3)',
    }));
  });

  async ngOnInit(): Promise<void> {
    await this.loadStats();
  }

  private async loadStats(): Promise<void> {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [notes, tasks, projects, canvasSessions] = await Promise.all([
      db.notes.toArray(),
      db.tasks.toArray(),
      db.projects.toArray(),
      db.canvasSessions.count(),
    ]);

    const notesByType: Record<string, number> = {};
    for (const n of notes) {
      notesByType[n.type] = (notesByType[n.type] ?? 0) + 1;
    }

    const tasksByPriority: Record<string, number> = {};
    const tasksByStatus: Record<string, number> = {};
    for (const t of tasks) {
      tasksByPriority[t.priority] = (tasksByPriority[t.priority] ?? 0) + 1;
      tasksByStatus[t.status] = (tasksByStatus[t.status] ?? 0) + 1;
    }

    this.stats.set({
      totalNotes: notes.length,
      totalTasks: tasks.length,
      doneTasks: tasks.filter(t => t.status === 'done').length,
      activeProjects: projects.filter(p => p.status === 'active').length,
      audioNotes: notes.filter(n => n.source === 'audio').length,
      canvasSessions,
      notesThisWeek: notes.filter(n => new Date(n.createdAt) >= weekAgo).length,
      tasksCompletedThisWeek: tasks.filter(t => t.status === 'done' && new Date(t.updatedAt) >= weekAgo).length,
      notesByType,
      tasksByPriority,
      tasksByStatus,
    });

    this.loading.set(false);
  }
}
