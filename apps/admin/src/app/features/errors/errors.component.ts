import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminApiService, AppErrorRecord } from '../../core/api/admin-api.service';

@Component({
  selector: 'app-errors',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">
      <div>
        <h1>Application Errors</h1>
        <p class="text-muted" style="margin-top:4px;font-size:13px">{{ total() }} total</p>
      </div>
      <div style="display:flex;gap:8px">
        <select class="input" style="max-width:140px" [(ngModel)]="resolvedFilter" (ngModelChange)="reload()">
          <option value="">All errors</option>
          <option value="false">Unresolved</option>
          <option value="true">Resolved</option>
        </select>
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
      } @else if (errors().length === 0) {
        <div style="padding:48px;text-align:center;color:var(--text-3)">No errors found.</div>
      } @else {
        <table class="admin-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Level</th>
              <th>Message</th>
              <th>Context</th>
              <th>Status</th>
              <th style="text-align:right">Action</th>
            </tr>
          </thead>
          <tbody>
            @for (err of errors(); track err.id) {
              <tr>
                <td class="monospace text-muted">{{ formatDate(err.createdAt) }}</td>
                <td><span class="badge" [class]="levelBadge(err.level)">{{ err.level }}</span></td>
                <td style="max-width:340px" class="truncate" [title]="err.message">
                  <span style="color:var(--text)">{{ err.message }}</span>
                </td>
                <td class="monospace text-muted" style="font-size:11px">
                  {{ contextSummary(err.context) }}
                </td>
                <td>
                  @if (err.resolved) {
                    <span class="badge badge-green">Resolved</span>
                  } @else {
                    <span class="badge badge-red">Open</span>
                  }
                </td>
                <td style="text-align:right">
                  @if (!err.resolved) {
                    <button class="btn btn-ghost btn-sm" (click)="resolve(err)">Resolve</button>
                  }
                </td>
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
export class ErrorsComponent implements OnInit {
  private readonly api = inject(AdminApiService);

  readonly errors     = signal<AppErrorRecord[]>([]);
  readonly loading    = signal(true);
  readonly total      = signal(0);
  readonly page       = signal(1);
  readonly totalPages = signal(1);

  resolvedFilter = 'false';
  private interval?: ReturnType<typeof setInterval>;

  ngOnInit() {
    this.reload();
    this.interval = setInterval(() => this.reload(), 30_000);
  }

  ngOnDestroy() { clearInterval(this.interval); }

  reload() {
    this.loading.set(true);
    const resolved = this.resolvedFilter === '' ? undefined : this.resolvedFilter === 'true';
    this.api.getErrors({ page: this.page(), limit: 20, resolved }).subscribe({
      next: (res) => {
        this.errors.set(res.errors);
        this.total.set(res.total);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  resolve(err: AppErrorRecord) {
    this.api.resolveError(err.id).subscribe(() => this.reload());
  }

  purge() {
    if (!confirm('Delete all resolved errors older than 30 days?')) return;
    this.api.purgeOldErrors().subscribe(res => {
      alert(`Deleted ${res.deleted} errors.`);
      this.reload();
    });
  }

  prevPage() { this.page.update(p => p - 1); this.reload(); }
  nextPage() { this.page.update(p => p + 1); this.reload(); }

  formatDate(d: string) {
    return new Date(d).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'medium' });
  }
  contextSummary(ctx: unknown) {
    if (!ctx || typeof ctx !== 'object') return '—';
    const c = ctx as Record<string, unknown>;
    return [c['method'], c['path'], c['statusCode']].filter(Boolean).join(' ');
  }
  levelBadge(l: string) { return l === 'error' ? 'badge badge-red' : 'badge badge-orange'; }
  paginationLabel() { const s = (this.page()-1)*20+1; const e = Math.min(s+19, this.total()); return `${s}–${e} of ${this.total()}`; }
}
