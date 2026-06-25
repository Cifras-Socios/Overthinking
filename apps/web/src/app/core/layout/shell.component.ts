import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  OnInit,
  ViewChild,
  inject,
  signal,
  computed,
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
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../auth/auth.service';
import { SyncStatusComponent } from '../../shared/components/sync-status/sync-status.component';
import { PwaInstallComponent } from '../../shared/components/pwa-install/pwa-install.component';
import { AudioApiService, type TranscriptionUsage } from '../../data-access/api-clients/audio-api.service';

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
    MatSnackBarModule,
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
          <!-- Audio transcription usage -->
          @if (audioUsage(); as usage) {
            <div class="audio-usage" [class.audio-usage--warn]="usagePct() >= 75" [class.audio-usage--full]="usagePct() >= 100">
              <div class="audio-usage-header">
                <span class="material-symbols-outlined audio-usage-icon">transcribe</span>
                <span class="audio-usage-title">Transcription</span>
                <span class="audio-usage-value">{{ usedMin() }}m / 60m</span>
              </div>
              <div class="audio-usage-track">
                <div
                  class="audio-usage-fill"
                  [style.width.%]="usagePct()"
                ></div>
              </div>
              @if (usagePct() >= 100) {
                <p class="audio-usage-msg audio-usage-msg--full">Limite atingido</p>
              } @else if (usagePct() >= 75) {
                <p class="audio-usage-msg audio-usage-msg--warn">{{ remMin() }}min restantes</p>
              }
            </div>
          }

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
        <mat-toolbar class="app-toolbar">
          <button mat-icon-button (click)="sidenav.toggle()" class="menu-btn">
            <mat-icon>menu</mat-icon>
          </button>
          <div class="toolbar-brand">
            <mat-icon class="toolbar-brand-icon">cloud_sync</mat-icon>
            <span>Overthinking</span>
          </div>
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
      background: var(--ot-background);
    }

    .app-sidenav {
      width: 256px;
      background: var(--ot-surface);
      border-right: 1px solid var(--ot-outline-variant);
      color: var(--ot-on-surface);
    }

    .sidenav-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 16px;
      border-bottom: 1px solid var(--ot-outline-variant);
    }

    .brand-icon {
      color: var(--ot-primary);
      font-size: 28px;
      width: 28px;
      height: 28px;
    }

    .brand-name {
      font-size: 18px;
      font-weight: 700;
      color: var(--ot-primary);
      letter-spacing: 0;
    }

    .nav-list {
      padding-top: 8px;
      flex: 1;
    }

    .nav-list a {
      border-radius: 8px;
      margin: 2px 8px;
      color: var(--ot-on-surface-variant);
      --mdc-list-list-item-label-text-color: var(--ot-on-surface-variant);
      --mdc-list-list-item-leading-icon-color: var(--ot-on-surface-variant);
    }

    .nav-list a.active-link {
      background: rgba(124, 58, 237, 0.2);
      color: var(--ot-primary);
      --mdc-list-list-item-label-text-color: var(--ot-primary);
      --mdc-list-list-item-leading-icon-color: var(--ot-primary);
      border: 1px solid rgba(167, 139, 250, 0.18);
    }

    .sidenav-footer {
      padding: 16px;
      border-top: 1px solid var(--ot-outline-variant);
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
      background: var(--ot-primary);
      color: var(--ot-on-primary);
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
      color: var(--ot-on-surface);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .user-email {
      font-size: 11px;
      color: var(--ot-secondary);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .app-toolbar {
      position: sticky;
      top: 0;
      z-index: 100;
      height: 53px;
      padding: 0 16px;
      background: var(--ot-surface) !important;
      color: var(--ot-on-surface);
      border-bottom: 1px solid var(--ot-outline-variant);
      box-shadow: none;
      font-family: var(--ot-font);
    }

    .toolbar-brand {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--ot-primary);
      font-size: 20px;
      font-weight: 700;
    }

    .toolbar-brand-icon {
      color: var(--ot-primary);
      font-size: 24px;
      width: 24px;
      height: 24px;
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
      background: var(--ot-surface-container-high);
      border: 1px solid var(--ot-outline-variant);
      color: var(--ot-on-surface);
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
      background: var(--ot-background);
    }

    .bottom-nav {
      display: none;
      position: fixed;
      bottom: 0;
      left: 0;
      width: 100%;
      background: var(--ot-surface);
      border-top: 1px solid var(--ot-outline-variant);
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
      transition: color 0.2s, background 0.2s, transform 0.2s;
    }

    .bottom-nav-item mat-icon {
      font-size: 22px;
      width: 22px;
      height: 22px;
    }

    .bottom-nav-item.active,
    .bottom-nav-item.active-link {
      color: var(--ot-primary);
      background: rgba(124, 58, 237, 0.2);
    }

    /* ── Audio usage widget ── */
    .audio-usage {
      margin: 0 0 16px;
      padding: 12px 14px;
      background: rgba(255,255,255,0.04);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 10px;
      transition: border-color 0.2s, background 0.2s;
    }
    .audio-usage--warn {
      background: rgba(245,158,11,0.08);
      border-color: rgba(245,158,11,0.3);
    }
    .audio-usage--full {
      background: rgba(239,68,68,0.08);
      border-color: rgba(239,68,68,0.3);
    }
    .audio-usage-header {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 8px;
    }
    .audio-usage-icon {
      font-size: 15px;
      color: var(--ot-primary);
      flex-shrink: 0;
    }
    .audio-usage--warn .audio-usage-icon { color: #f59e0b; }
    .audio-usage--full .audio-usage-icon { color: #ef4444; }
    .audio-usage-title {
      font-size: 12px;
      font-weight: 600;
      color: var(--ot-on-surface-variant);
      flex: 1;
    }
    .audio-usage-value {
      font-size: 11px;
      font-weight: 700;
      color: var(--ot-secondary);
      font-family: monospace;
    }
    .audio-usage-track {
      height: 5px;
      background: rgba(255,255,255,0.1);
      border-radius: 3px;
      overflow: hidden;
    }
    .audio-usage-fill {
      height: 100%;
      background: var(--ot-primary);
      border-radius: 3px;
      transition: width 0.5s ease, background 0.3s;
      max-width: 100%;
    }
    .audio-usage--warn .audio-usage-fill { background: #f59e0b; }
    .audio-usage--full .audio-usage-fill { background: #ef4444; }
    .audio-usage-msg {
      font-size: 11px;
      margin: 6px 0 0;
    }
    .audio-usage-msg--warn { color: #fbbf24; }
    .audio-usage-msg--full { color: #f87171; }

    @media (max-width: 768px) {
      .menu-btn {
        display: flex;
      }

      .bottom-nav {
        display: flex;
      }

      .main-content {
        padding: 24px 16px 96px;
      }
    }
  `,
  ],
})
export class ShellComponent implements OnInit {
  @ViewChild('sidenav') sidenav!: MatSidenav;

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly audioApi = inject(AudioApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly user = this.authService.currentUser;
  readonly isMobile = signal(window.innerWidth < 768);
  readonly audioUsage = signal<TranscriptionUsage | null>(null);

  readonly usagePct = computed(() => {
    const u = this.audioUsage();
    return u ? Math.min(100, Math.round((u.usedSeconds / u.limitSeconds) * 100)) : 0;
  });
  readonly usedMin = computed(() => Math.floor((this.audioUsage()?.usedSeconds ?? 0) / 60));
  readonly remMin = computed(() => Math.floor((this.audioUsage()?.remainingSeconds ?? 3600) / 60));

  ngOnInit(): void {
    this.audioApi.getUsage().subscribe((usage) => {
      this.audioUsage.set(usage);
      const pct = Math.round((usage.usedSeconds / usage.limitSeconds) * 100);
      if (pct >= 75 && pct < 100) {
        this.snackBar.open(
          `⚠️ ${this.remMin()}min de transcrição restantes (${pct}% usado)`,
          'OK',
          { duration: 6000, panelClass: ['snack-warn'] },
        );
      } else if (pct >= 100) {
        this.snackBar.open(
          '🔴 Limite de 1h de transcrição atingido',
          'OK',
          { duration: 8000, panelClass: ['snack-error'] },
        );
      }
    });
  }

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

  @HostListener('window:resize')
  onResize(): void {
    this.isMobile.set(window.innerWidth < 768);
  }

  toggleSidenav(): void {
    void this.sidenav.toggle();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
