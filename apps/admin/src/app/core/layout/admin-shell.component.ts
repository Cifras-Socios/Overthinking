import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AdminAuthService } from '../auth/admin-auth.service';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell">
      <aside class="sidebar">
        <div class="sidebar-logo">
          <span class="material-symbols-outlined" style="color:var(--accent);font-size:20px">neurology</span>
          <span class="logo-text">Admin</span>
        </div>

        <nav class="sidebar-nav">
          <a class="nav-link" routerLink="/dashboard" routerLinkActive="active">
            <span class="material-symbols-outlined">dashboard</span>
            Dashboard
          </a>
          <a class="nav-link" routerLink="/users" routerLinkActive="active">
            <span class="material-symbols-outlined">group</span>
            Users
          </a>
          <a class="nav-link" routerLink="/tickets" routerLinkActive="active">
            <span class="material-symbols-outlined">support_agent</span>
            Tickets
          </a>
          <a class="nav-link" routerLink="/errors" routerLinkActive="active">
            <span class="material-symbols-outlined">bug_report</span>
            Errors
          </a>
          <a class="nav-link" routerLink="/logs" routerLinkActive="active">
            <span class="material-symbols-outlined">monitoring</span>
            Logs
          </a>
        </nav>

        <div class="sidebar-footer">
          <div class="admin-info">
            <div class="admin-avatar">{{ initials() }}</div>
            <div class="admin-meta">
              <span class="admin-name">{{ auth.currentUser()?.name }}</span>
              <span class="admin-badge">Admin</span>
            </div>
          </div>
          <button class="btn btn-ghost btn-icon" (click)="auth.logout()" title="Logout">
            <span class="material-symbols-outlined">logout</span>
          </button>
        </div>
      </aside>

      <main class="content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    .shell {
      display: flex;
      height: 100vh;
      overflow: hidden;
    }

    .sidebar {
      width: 220px;
      flex-shrink: 0;
      background: var(--surface);
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      padding: 0;
    }

    .sidebar-logo {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 20px 18px 16px;
      border-bottom: 1px solid var(--border);
      font-size: 15px;
      font-weight: 700;
      color: var(--text);
    }

    .logo-text { letter-spacing: -0.02em; }

    .sidebar-nav {
      flex: 1;
      padding: 12px 10px;
      display: flex;
      flex-direction: column;
      gap: 2px;
      overflow-y: auto;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 10px;
      border-radius: var(--r-sm);
      color: var(--text-2);
      text-decoration: none;
      font-size: 13.5px;
      font-weight: 500;
      transition: background var(--t), color var(--t);

      .material-symbols-outlined { font-size: 18px; }

      &:hover { background: var(--surface-2); color: var(--text); }
      &.active {
        background: var(--accent-s);
        color: var(--accent);
        .material-symbols-outlined { font-variation-settings: 'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24; }
      }
    }

    .sidebar-footer {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 14px 12px;
      border-top: 1px solid var(--border);
    }

    .admin-info {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .admin-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: var(--accent-s);
      color: var(--accent);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
      flex-shrink: 0;
    }

    .admin-meta {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .admin-name {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .admin-badge {
      font-size: 10px;
      font-weight: 600;
      color: var(--accent);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .content {
      flex: 1;
      overflow-y: auto;
      padding: 28px 32px;
    }
  `],
})
export class AdminShellComponent {
  readonly auth = inject(AdminAuthService);

  initials() {
    const name = this.auth.currentUser()?.name ?? '';
    return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  }
}
