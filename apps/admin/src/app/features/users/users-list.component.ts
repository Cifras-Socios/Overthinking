import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminApiService, AdminUser } from '../../core/api/admin-api.service';

@Component({
  selector: 'app-users-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div class="page-header">
      <h1>Users</h1>
      <p class="text-muted" style="margin-top:4px;font-size:13px">{{ total() }} total</p>
    </div>

    <div class="filters card" style="margin:20px 0;padding:14px 16px;display:flex;align-items:center;gap:12px;flex-wrap:wrap">
      <input class="input" style="max-width:240px" placeholder="Search name or email…"
        [(ngModel)]="searchQuery" (ngModelChange)="onSearch()" />
      <select class="input" style="max-width:130px" [(ngModel)]="planFilter" (ngModelChange)="reload()">
        <option value="">All plans</option>
        <option value="free">Free</option>
        <option value="premium">Premium</option>
      </select>
      <select class="input" style="max-width:130px" [(ngModel)]="roleFilter" (ngModelChange)="reload()">
        <option value="">All roles</option>
        <option value="user">User</option>
        <option value="admin">Admin</option>
      </select>
    </div>

    <div class="card">
      @if (loading()) {
        <div style="padding:48px;text-align:center;color:var(--text-3)">
          <span class="material-symbols-outlined loading-spinner" style="font-size:28px">progress_activity</span>
        </div>
      } @else if (users().length === 0) {
        <div style="padding:48px;text-align:center;color:var(--text-3)">No users found.</div>
      } @else {
        <table class="admin-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Plan</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined</th>
              <th style="text-align:right">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (user of users(); track user.id) {
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:10px">
                    <div class="user-avatar">{{ initials(user.name) }}</div>
                    <div>
                      <div style="font-weight:600;color:var(--text)">{{ user.name }}</div>
                      <div style="font-size:12px;color:var(--text-3)">{{ user.email }}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span class="badge" [class]="planBadge(user.plan)">{{ user.plan }}</span>
                </td>
                <td>
                  <span class="badge" [class]="roleBadge(user.role)">{{ user.role }}</span>
                </td>
                <td>
                  @if (user.isDisabled) {
                    <span class="badge badge-red">Disabled</span>
                  } @else {
                    <span class="badge badge-green">Active</span>
                  }
                </td>
                <td class="text-muted" style="font-size:12px">{{ formatDate(user.createdAt) }}</td>
                <td style="text-align:right">
                  <div style="display:flex;gap:6px;justify-content:flex-end">
                    <button class="btn btn-ghost btn-sm" (click)="openDetail(user)">View</button>
                    <button class="btn btn-ghost btn-sm" (click)="togglePlan(user)">
                      {{ user.plan === 'free' ? '→ Premium' : '→ Free' }}
                    </button>
                    <button class="btn btn-ghost btn-sm" (click)="toggleDisable(user)">
                      {{ user.isDisabled ? 'Enable' : 'Disable' }}
                    </button>
                  </div>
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
  styles: [`
    .page-header { margin-bottom: 4px; }
    .user-avatar {
      width: 34px; height: 34px; border-radius: 50%;
      background: var(--surface-3); color: var(--text-2);
      display: flex; align-items: center; justify-content: center;
      font-size: 12px; font-weight: 700; flex-shrink: 0;
    }
  `],
})
export class UsersListComponent implements OnInit {
  private readonly api    = inject(AdminApiService);
  private readonly router = inject(Router);

  readonly users      = signal<AdminUser[]>([]);
  readonly loading    = signal(true);
  readonly total      = signal(0);
  readonly page       = signal(1);
  readonly totalPages = signal(1);

  searchQuery = '';
  planFilter  = '';
  roleFilter  = '';
  private searchTimer?: ReturnType<typeof setTimeout>;

  ngOnInit() { this.reload(); }

  reload() {
    this.loading.set(true);
    this.api.getUsers({ page: this.page(), limit: 20, search: this.searchQuery || undefined, plan: this.planFilter || undefined, role: this.roleFilter || undefined }).subscribe({
      next: (res) => {
        this.users.set(res.users);
        this.total.set(res.total);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onSearch() {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => { this.page.set(1); this.reload(); }, 300);
  }

  prevPage() { this.page.update(p => p - 1); this.reload(); }
  nextPage() { this.page.update(p => p + 1); this.reload(); }

  openDetail(user: AdminUser) { this.router.navigate(['/users', user.id]); }

  togglePlan(user: AdminUser) {
    const newPlan = user.plan === 'free' ? 'premium' : 'free';
    this.api.updateUser(user.id, { plan: newPlan }).subscribe(() => this.reload());
  }

  toggleDisable(user: AdminUser) {
    this.api.updateUser(user.id, { isDisabled: !user.isDisabled }).subscribe(() => this.reload());
  }

  initials(name: string) { return name.split(' ').map(w => w[0]).slice(0,2).join('').toUpperCase(); }
  formatDate(d: string) { return new Date(d).toLocaleDateString(); }
  paginationLabel() { const s = (this.page()-1)*20+1; const e = Math.min(s+19, this.total()); return `${s}–${e} of ${this.total()}`; }
  planBadge(p: string) { return p === 'premium' ? 'badge badge-blue' : 'badge badge-gray'; }
  roleBadge(r: string) { return r === 'admin' ? 'badge badge-purple' : 'badge badge-gray'; }
}
