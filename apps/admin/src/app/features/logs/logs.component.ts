import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminApiService, RequestLogRecord } from '../../core/api/admin-api.service';

@Component({
  selector: 'app-logs',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">
      <div>
        <h1>Request Logs</h1>
        <p class="text-muted" style="margin-top:4px;font-size:13px">Slow (>500ms) and error requests only</p>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <label style="display:flex;align-items:center;gap:6px;font-size:13px;color:var(--text-2);cursor:pointer">
          <input type="checkbox" [(ngModel)]="slowOnly" (ngModelChange)="reload()" style="accent-color:var(--accent)" />
          Slow only
        </label>
        <label style="display:flex;align-items:center;gap:6px;font-size:13px;color:var(--text-2);cursor:pointer">
          <input type="checkbox" [(ngModel)]="errorsOnly" (ngModelChange)="reload()" style="accent-color:var(--accent)" />
          Errors only
        </label>
        <button class="btn btn-ghost" (click)="purge()">
          <span class="material-symbols-outlined" style="font-size:16px">delete_sweep</span>
          Purge old
        </button>
      </div>
    </div>

    <div class="card">
      @if (loading()) {
        <div style="padding:48px;text-align:center;color:var(--text-3)">
          <span class="material-symbols-outlined loading-spinner" style="font-size:28px">progress_activity</span>
        </div>
      } @else if (logs().length === 0) {
        <div style="padding:48px;text-align:center;color:var(--text-3)">
          No matching logs. Try widening the filters.
        </div>
      } @else {
        <table class="admin-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Method</th>
              <th>Path</th>
              <th>Status</th>
              <th>Duration</th>
              <th>User</th>
            </tr>
          </thead>
          <tbody>
            @for (log of logs(); track log.id) {
              <tr>
                <td class="monospace text-muted" style="font-size:11px;white-space:nowrap">{{ formatDate(log.createdAt) }}</td>
                <td><span class="badge" [class]="methodBadge(log.method)">{{ log.method }}</span></td>
                <td class="monospace truncate" style="max-width:280px;color:var(--text)" [title]="log.path">{{ log.path }}</td>
                <td><span class="badge" [class]="statusBadge(log.statusCode)">{{ log.statusCode }}</span></td>
                <td [style.color]="log.duration > 1000 ? 'var(--red)' : log.duration > 500 ? 'var(--orange)' : 'var(--text-2)'">
                  {{ log.duration }}ms
                </td>
                <td class="monospace text-muted" style="font-size:11px">{{ log.userId ? log.userId.slice(0,8)+'…' : '—' }}</td>
              </tr>
            }
          </tbody>
        </table>
        <div class="pagination">
          <span>{{ paginationLabel() }}</span>
          <div class="page-controls">
            <button class="btn btn-ghost btn-sm btn-icon" [disabled]="page() <= 1" (click)="prevPage()">
              <span class="material-symbols-outlined" style="font-size:16px">chevron_left</span>
            </button>
            <span>{{ page() }} / {{ totalPages() }}</span>
            <button class="btn btn-ghost btn-sm btn-icon" [disabled]="page() >= totalPages()" (click)="nextPage()">
              <span class="material-symbols-outlined" style="font-size:16px">chevron_right</span>
            </button>
          </div>
        </div>
      }
    </div>
  `,
})
export class LogsComponent implements OnInit {
  private readonly api = inject(AdminApiService);

  readonly logs       = signal<RequestLogRecord[]>([]);
  readonly loading    = signal(true);
  readonly total      = signal(0);
  readonly page       = signal(1);
  readonly totalPages = signal(1);

  slowOnly   = false;
  errorsOnly = false;

  ngOnInit() { this.reload(); }

  reload() {
    this.loading.set(true);
    this.api.getLogs({ page: this.page(), limit: 50, slowOnly: this.slowOnly || undefined, errorsOnly: this.errorsOnly || undefined }).subscribe({
      next: (res) => {
        this.logs.set(res.logs);
        this.total.set(res.total);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  purge() {
    if (!confirm('Delete all request logs older than 7 days?')) return;
    this.api.purgeOldLogs().subscribe(res => { alert(`Deleted ${res.deleted} logs.`); this.reload(); });
  }

  prevPage() { this.page.update(p => p - 1); this.reload(); }
  nextPage() { this.page.update(p => p + 1); this.reload(); }

  formatDate(d: string) { return new Date(d).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'medium' }); }
  methodBadge(m: string) {
    const map: Record<string, string> = { GET: 'badge badge-blue', POST: 'badge badge-green', PATCH: 'badge badge-orange', DELETE: 'badge badge-red', PUT: 'badge badge-orange' };
    return map[m] ?? 'badge badge-gray';
  }
  statusBadge(s: number) {
    if (s < 300) return 'badge badge-green';
    if (s < 400) return 'badge badge-blue';
    if (s < 500) return 'badge badge-orange';
    return 'badge badge-red';
  }
  paginationLabel() { const s = (this.page()-1)*50+1; const e = Math.min(s+49, this.total()); return `${s}–${e} of ${this.total()}`; }
}
