import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminApiService, AdminUserDetail } from '../../core/api/admin-api.service';

@Component({
  selector: 'app-user-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button class="btn btn-ghost btn-sm" style="margin-bottom:20px" (click)="router.navigate(['/users'])">
      <span class="material-symbols-outlined" style="font-size:16px">arrow_back</span>
      Back
    </button>

    @if (loading()) {
      <div style="padding:60px;text-align:center;color:var(--text-3)">
        <span class="material-symbols-outlined loading-spinner" style="font-size:28px">progress_activity</span>
      </div>
    } @else if (user()) {
      <div class="user-header card" style="padding:24px;margin-bottom:20px;display:flex;align-items:center;gap:20px">
        <div class="big-avatar">{{ initials(user()!.name) }}</div>
        <div style="flex:1">
          <h1>{{ user()!.name }}</h1>
          <div style="font-size:13px;color:var(--text-3);margin-top:4px">{{ user()!.email }}</div>
          <div style="display:flex;align-items:center;gap:8px;margin-top:10px">
            <span class="badge" [class]="planBadge(user()!.plan)">{{ user()!.plan }}</span>
            <span class="badge" [class]="roleBadge(user()!.role)">{{ user()!.role }}</span>
            @if (user()!.isDisabled) {
              <span class="badge badge-red">Disabled</span>
            }
          </div>
        </div>
        <div style="font-size:12px;color:var(--text-3);text-align:right">
          <div>Joined {{ formatDate(user()!.createdAt) }}</div>
          <div style="margin-top:3px">Updated {{ formatDate(user()!.updatedAt) }}</div>
        </div>
      </div>

      <div class="stat-grid" style="margin-bottom:20px">
        <div class="stat-card">
          <div class="stat-label">Notes</div>
          <div class="stat-value">{{ user()!.stats.notes }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Tasks</div>
          <div class="stat-value">{{ user()!.stats.tasks }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Projects</div>
          <div class="stat-value">{{ user()!.stats.projects }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Canvas</div>
          <div class="stat-value">{{ user()!.stats.canvas }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Audio Used</div>
          <div class="stat-value" style="font-size:20px">{{ formatAudio(user()!.stats.audioSecondsUsed) }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Sync Ops</div>
          <div class="stat-value">{{ user()!.stats.syncOperations }}</div>
        </div>
      </div>

      <div class="card" style="padding:20px">
        <h2 style="margin-bottom:16px">Actions</h2>
        <div style="display:flex;flex-wrap:wrap;gap:10px">
          <button class="btn btn-ghost" (click)="togglePlan()">
            <span class="material-symbols-outlined" style="font-size:16px">upgrade</span>
            Set to {{ user()!.plan === 'free' ? 'Premium' : 'Free' }}
          </button>
          <button class="btn btn-ghost" (click)="toggleRole()">
            <span class="material-symbols-outlined" style="font-size:16px">admin_panel_settings</span>
            Set as {{ user()!.role === 'admin' ? 'User' : 'Admin' }}
          </button>
          <button class="btn btn-ghost" (click)="toggleDisable()">
            <span class="material-symbols-outlined" style="font-size:16px">{{ user()!.isDisabled ? 'check_circle' : 'block' }}</span>
            {{ user()!.isDisabled ? 'Enable account' : 'Disable account' }}
          </button>
          <button class="btn btn-danger" (click)="deleteUser()">
            <span class="material-symbols-outlined" style="font-size:16px">delete</span>
            Delete account
          </button>
        </div>
      </div>
    }
  `,
  styles: [`
    .big-avatar {
      width: 56px; height: 56px; border-radius: 50%;
      background: var(--accent-s); color: var(--accent);
      display: flex; align-items: center; justify-content: center;
      font-size: 20px; font-weight: 700; flex-shrink: 0;
    }
  `],
})
export class UserDetailComponent implements OnInit {
  private readonly api   = inject(AdminApiService);
  private readonly route = inject(ActivatedRoute);
  readonly router        = inject(Router);

  readonly user    = signal<AdminUserDetail | null>(null);
  readonly loading = signal(true);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.load(id);
  }

  private load(id: string) {
    this.api.getUser(id).subscribe({
      next: (u) => { this.user.set(u); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  togglePlan() {
    const u = this.user()!;
    this.api.updateUser(u.id, { plan: u.plan === 'free' ? 'premium' : 'free' }).subscribe(() => this.load(u.id));
  }

  toggleRole() {
    const u = this.user()!;
    this.api.updateUser(u.id, { role: u.role === 'admin' ? 'user' : 'admin' }).subscribe(() => this.load(u.id));
  }

  toggleDisable() {
    const u = this.user()!;
    this.api.updateUser(u.id, { isDisabled: !u.isDisabled }).subscribe(() => this.load(u.id));
  }

  deleteUser() {
    const u = this.user()!;
    if (!confirm(`Delete ${u.name}? This cannot be undone.`)) return;
    this.api.deleteUser(u.id).subscribe(() => this.router.navigate(['/users']));
  }

  initials(name: string) { return name.split(' ').map(w => w[0]).slice(0,2).join('').toUpperCase(); }
  formatDate(d: string) { return new Date(d).toLocaleDateString(); }
  formatAudio(s: number) { const m = Math.floor(s/60); const sec = s%60; return `${m}m ${sec}s`; }
  planBadge(p: string) { return p === 'premium' ? 'badge badge-blue' : 'badge badge-gray'; }
  roleBadge(r: string) { return r === 'admin' ? 'badge badge-purple' : 'badge badge-gray'; }
}
