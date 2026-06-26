import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { AdminApiService, AdminStats } from '../../core/api/admin-api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header" style="margin-bottom:28px">
      <h1>Dashboard</h1>
      <p class="text-muted" style="margin-top:4px;font-size:13px">Platform overview · auto-refreshes every 30s</p>
    </div>

    @if (loading()) {
      <div style="text-align:center;padding:60px 0;color:var(--text-3)">
        <span class="material-symbols-outlined loading-spinner" style="font-size:32px">progress_activity</span>
      </div>
    } @else if (stats()) {
      <section>
        <h3 class="section-label">Users</h3>
        <div class="stat-grid">
          <div class="stat-card">
            <div class="stat-label">Total</div>
            <div class="stat-value">{{ stats()!.users.total }}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Free</div>
            <div class="stat-value" style="color:var(--text-2)">{{ stats()!.users.free }}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Premium</div>
            <div class="stat-value" style="color:var(--accent)">{{ stats()!.users.premium }}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Admins</div>
            <div class="stat-value" style="color:var(--purple)">{{ stats()!.users.admin }}</div>
          </div>
        </div>
      </section>

      <section style="margin-top:28px">
        <h3 class="section-label">Content</h3>
        <div class="stat-grid">
          <div class="stat-card">
            <div class="stat-label">Notes</div>
            <div class="stat-value">{{ stats()!.entities.notes }}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Tasks</div>
            <div class="stat-value">{{ stats()!.entities.tasks }}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Projects</div>
            <div class="stat-value">{{ stats()!.entities.projects }}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Canvas</div>
            <div class="stat-value">{{ stats()!.entities.canvas }}</div>
          </div>
        </div>
      </section>

      <section style="margin-top:28px">
        <h3 class="section-label">Alerts</h3>
        <div class="stat-grid" style="grid-template-columns:repeat(2,1fr);max-width:400px">
          <div class="stat-card" [style.border-color]="stats()!.openErrors > 0 ? 'var(--red)' : ''">
            <div class="stat-label">Open Errors</div>
            <div class="stat-value" [style.color]="stats()!.openErrors > 0 ? 'var(--red)' : 'var(--text)'">
              {{ stats()!.openErrors }}
            </div>
            <div class="stat-sub">unresolved</div>
          </div>
          <div class="stat-card" [style.border-color]="stats()!.openTickets > 0 ? 'var(--orange)' : ''">
            <div class="stat-label">Open Tickets</div>
            <div class="stat-value" [style.color]="stats()!.openTickets > 0 ? 'var(--orange)' : 'var(--text)'">
              {{ stats()!.openTickets }}
            </div>
            <div class="stat-sub">awaiting reply</div>
          </div>
        </div>
      </section>
    }
  `,
  styles: [`
    .section-label {
      font-size: 11px;
      font-weight: 600;
      color: var(--text-3);
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin-bottom: 12px;
    }
  `],
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(AdminApiService);

  readonly stats   = signal<AdminStats | null>(null);
  readonly loading = signal(true);
  private interval?: ReturnType<typeof setInterval>;

  ngOnInit() {
    this.load();
    this.interval = setInterval(() => this.load(), 30_000);
  }

  ngOnDestroy() {
    clearInterval(this.interval);
  }

  private load() {
    this.api.getStats().subscribe({
      next: (s) => { this.stats.set(s); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
