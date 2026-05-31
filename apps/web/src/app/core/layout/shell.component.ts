import {
  ChangeDetectionStrategy,
  Component,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { MatSidenav } from '@angular/material/sidenav';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuthService } from '../auth/auth.service';
import { SyncStatusComponent } from '../../shared/components/sync-status/sync-status.component';
import { PwaInstallComponent } from '../../shared/components/pwa-install/pwa-install.component';

interface NavItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-shell',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatTooltipModule,
    SyncStatusComponent,
    PwaInstallComponent,
  ],
  template: `
    <app-pwa-install />
    <mat-sidenav-container class="shell-container">
      <mat-sidenav
        #sidenav
        [mode]="isMobile() ? 'over' : 'side'"
        [opened]="!isMobile()"
        class="app-sidenav"
      >
        <div class="sidenav-header">
          <mat-icon class="brand-icon">cloud_sync</mat-icon>
          <span class="brand-name">Overthinking</span>
        </div>

        <mat-nav-list class="nav-list">
          @for (item of navItems; track item.route) {
            <a
              mat-list-item
              [routerLink]="item.route"
              routerLinkActive="active-link"
              [matTooltip]="item.label"
              matTooltipPosition="right"
            >
              <mat-icon matListItemIcon>{{ item.icon }}</mat-icon>
              <span matListItemTitle>{{ item.label }}</span>
            </a>
          }
        </mat-nav-list>

        <div class="sidenav-footer">
          <mat-divider />
          <div class="user-info">
            @if (user()) {
              <div class="user-avatar">
                {{ user()!.name.charAt(0).toUpperCase() }}
              </div>
              <div class="user-details">
                <span class="user-name">{{ user()!.name }}</span>
                <span class="user-email">{{ user()!.email }}</span>
              </div>
            }
          </div>
        </div>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar color="primary" class="app-toolbar">
          <button mat-icon-button (click)="sidenav.toggle()" class="menu-btn">
            <mat-icon>menu</mat-icon>
          </button>
          <span class="toolbar-spacer"></span>
          <app-sync-status />
          <button mat-icon-button [matMenuTriggerFor]="userMenu">
            <div class="avatar-btn">
              {{ user()?.name?.charAt(0)?.toUpperCase() ?? 'U' }}
            </div>
          </button>
          <mat-menu #userMenu="matMenu">
            <button mat-menu-item routerLink="/app/settings">
              <mat-icon>settings</mat-icon>
              Settings
            </button>
            <mat-divider />
            <button mat-menu-item (click)="logout()">
              <mat-icon>logout</mat-icon>
              Sign Out
            </button>
          </mat-menu>
        </mat-toolbar>

        <main class="main-content">
          <router-outlet />
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>

    <nav class="bottom-nav">
      <a class="bottom-nav-item" routerLink="/app/dashboard" routerLinkActive="active">
        <mat-icon>home</mat-icon>
        <span>Home</span>
      </a>
      <a class="bottom-nav-item" routerLink="/app/inbox" routerLinkActive="active">
        <mat-icon>inbox</mat-icon>
        <span>Inbox</span>
      </a>
      <a class="bottom-nav-item" routerLink="/app/kanban" routerLinkActive="active">
        <mat-icon>view_kanban</mat-icon>
        <span>Kanban</span>
      </a>
      <a class="bottom-nav-item" routerLink="/app/canvas" routerLinkActive="active">
        <mat-icon>draw</mat-icon>
        <span>Canvas</span>
      </a>
      <button class="bottom-nav-item" (click)="toggleSidenav()">
        <mat-icon>menu</mat-icon>
        <span>Menu</span>
      </button>
    </nav>
  `,
  styles: [
    `
    .shell-container {
      height: 100vh;
    }

    .app-sidenav {
      width: 256px;
      background: #1e1e2e;
      border-right: 1px solid rgba(255,255,255,0.08);
    }

    .sidenav-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 16px;
      border-bottom: 1px solid rgba(255,255,255,0.08);
    }

    .brand-icon {
      color: #6750a4;
      font-size: 28px;
      width: 28px;
      height: 28px;
    }

    .brand-name {
      font-size: 18px;
      font-weight: 700;
      color: white;
      letter-spacing: 0.5px;
    }

    .nav-list {
      padding-top: 8px;
      flex: 1;
    }

    .nav-list a {
      border-radius: 8px;
      margin: 2px 8px;
      color: rgba(255,255,255,0.7);
    }

    .nav-list a.active-link {
      background: rgba(103, 80, 164, 0.2);
      color: #d0bcff;
    }

    .sidenav-footer {
      padding: 16px;
      border-top: 1px solid rgba(255,255,255,0.08);
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-top: 12px;
    }

    .user-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #6750a4;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 14px;
    }

    .user-details {
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .user-name {
      font-size: 13px;
      font-weight: 600;
      color: white;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .user-email {
      font-size: 11px;
      color: rgba(255,255,255,0.5);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .app-toolbar {
      position: sticky;
      top: 0;
      z-index: 100;
      box-shadow: 0 2px 4px rgba(0,0,0,0.2);
    }

    .toolbar-spacer {
      flex: 1;
    }

    .menu-btn {
      display: none;
    }

    .avatar-btn {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: #6750a4;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 13px;
    }

    .main-content {
      padding: 24px;
      min-height: calc(100vh - 64px);
      overflow-y: auto;
    }

    .bottom-nav {
      display: none;
      position: fixed;
      bottom: 0;
      left: 0;
      width: 100%;
      background: #1e1e2e;
      border-top: 1px solid rgba(255,255,255,0.08);
      z-index: 200;
      justify-content: space-around;
      align-items: center;
      padding: 8px 0 16px;
    }

    .bottom-nav-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      background: none;
      border: none;
      cursor: pointer;
      color: rgba(255,255,255,0.5);
      font-size: 10px;
      font-family: inherit;
      text-decoration: none;
      padding: 4px 12px;
      border-radius: 8px;
      transition: color 0.2s;
    }

    .bottom-nav-item mat-icon {
      font-size: 22px;
      width: 22px;
      height: 22px;
    }

    .bottom-nav-item.active,
    .bottom-nav-item.active-link {
      color: #d0bcff;
    }

    @media (max-width: 768px) {
      .menu-btn {
        display: flex;
      }

      .bottom-nav {
        display: flex;
      }

      .main-content {
        padding-bottom: 80px;
      }
    }
  `,
  ],
})
export class ShellComponent {
  @ViewChild('sidenav') sidenav!: MatSidenav;

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly user = this.authService.currentUser;
  readonly isMobile = signal(window.innerWidth < 768);

  readonly navItems: NavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/app/dashboard' },
    { label: 'Inbox', icon: 'inbox', route: '/app/inbox' },
    { label: 'Projects', icon: 'folder', route: '/app/projects' },
    { label: 'Tasks', icon: 'task_alt', route: '/app/tasks' },
    { label: 'Kanban', icon: 'view_kanban', route: '/app/kanban' },
    { label: 'Canvas', icon: 'draw', route: '/app/canvas' },
    { label: 'Sync', icon: 'sync', route: '/app/sync' },
    { label: 'Settings', icon: 'settings', route: '/app/settings' },
  ];

  toggleSidenav(): void {
    void this.sidenav.toggle();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
