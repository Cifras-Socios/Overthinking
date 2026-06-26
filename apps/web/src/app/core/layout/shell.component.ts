import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  OnInit,
  inject,
  signal,
  computed,
} from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../auth/auth.service';
import { PlanService } from '../services/plan.service';
import { SyncStatusComponent } from '../../shared/components/sync-status/sync-status.component';
import { PwaInstallComponent } from '../../shared/components/pwa-install/pwa-install.component';
import { TimerWidgetComponent } from '../../shared/components/timer-widget/timer-widget.component';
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
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    FormsModule,
    MatSnackBarModule,
    SyncStatusComponent,
    PwaInstallComponent,
    TimerWidgetComponent,
  ],
  template: `
    <app-pwa-install />

    <div class="app-shell" [class.sidebar-open]="sidebarOpen()">

      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="sidebar-brand">
          <div class="brand-logo">OT</div>
          <span class="brand-name">Overthinking</span>
        </div>

        <nav class="sidebar-nav">
          @for (item of navItems; track item.route) {
            <a class="nav-item"
               [routerLink]="item.route"
               routerLinkActive="active"
               (click)="closeSidebarOnMobile()">
              <span class="material-symbols-outlined nav-icon">{{ item.icon }}</span>
              <span class="nav-label">{{ item.label }}</span>
            </a>
          }
        </nav>

        <div class="sidebar-footer">
          <!-- Audio usage widget -->
          @if (planService.isPremium()) {
            @if (audioUsage(); as usage) {
              <div class="audio-usage" [class.warn]="usagePct() >= 75" [class.full]="usagePct() >= 100">
                <div class="audio-usage-hd">
                  <span class="material-symbols-outlined" style="font-size:14px">transcribe</span>
                  <span class="audio-usage-title">Transcription</span>
                  <span class="audio-usage-val">{{ usedMin() }}m / 60m</span>
                </div>
                <div class="audio-usage-track">
                  <div class="audio-usage-fill" [style.width.%]="usagePct()"></div>
                </div>
                @if (usagePct() >= 100) {
                  <p class="audio-usage-msg full">Limit reached</p>
                } @else if (usagePct() >= 75) {
                  <p class="audio-usage-msg warn">{{ remMin() }}min left</p>
                }
              </div>
            }
          } @else {
            <div class="plan-upgrade-hint">
              <span class="material-symbols-outlined" style="font-size:14px;color:var(--text-3)">workspace_premium</span>
              <span>Free plan</span>
              <a routerLink="/" class="upgrade-link">Upgrade</a>
            </div>
          }

          <!-- User menu -->
          <div class="user-area">
            <button class="user-menu-btn" (click)="toggleUserMenu($event)">
              <div class="user-avatar">{{ userInitial() }}</div>
              <div class="user-info">
                <span class="user-name">{{ user()?.name }}</span>
                <span class="user-email">{{ user()?.email }}</span>
              </div>
              <span class="material-symbols-outlined" style="font-size:16px;color:var(--text-3)">expand_more</span>
            </button>

            @if (showUserMenu()) {
              <div class="user-dropdown">
                <a class="user-dropdown-item" routerLink="/app/settings" (click)="showUserMenu.set(false)">
                  <span class="material-symbols-outlined" style="font-size:15px">settings</span>
                  Settings
                </a>
                <div class="user-dropdown-sep"></div>
                <button class="user-dropdown-item danger" (click)="logout()">
                  <span class="material-symbols-outlined" style="font-size:15px">logout</span>
                  Sign out
                </button>
              </div>
            }
          </div>
        </div>
      </aside>

      <!-- Mobile overlay -->
      <div class="sidebar-overlay" (click)="sidebarOpen.set(false)"></div>

      <!-- Main wrapper -->
      <div class="main-wrapper">
        <header class="topbar">
          <button class="btn btn-icon topbar-menu-btn" (click)="sidebarOpen.update(v => !v)" aria-label="Toggle menu">
            <span class="material-symbols-outlined" style="font-size:20px">menu</span>
          </button>

          <div class="topbar-search">
            <span class="material-symbols-outlined search-icon" style="font-size:16px">search</span>
            <input
              type="text"
              class="search-input"
              placeholder="Search notes, tasks, projects…"
              [(ngModel)]="searchQuery"
              (keyup.enter)="doSearch()"
            />
          </div>

          <div class="topbar-actions">
            <app-sync-status />
            <app-pwa-install />
          </div>
        </header>

        <main class="main-content" [class.no-pad]="isCanvasRoute()">
          <router-outlet />
        </main>
      </div>
    </div>

    <!-- Bottom nav (mobile) -->
    <nav class="bottom-nav">
      <a class="bottom-nav-item" routerLink="/app/dashboard" routerLinkActive="active">
        <span class="material-symbols-outlined">home</span>
        <span>Home</span>
      </a>
      <a class="bottom-nav-item" routerLink="/app/inbox" routerLinkActive="active">
        <span class="material-symbols-outlined">inbox</span>
        <span>Inbox</span>
      </a>
      <a class="bottom-nav-item" routerLink="/app/kanban" routerLinkActive="active">
        <span class="material-symbols-outlined">view_kanban</span>
        <span>Kanban</span>
      </a>
      <a class="bottom-nav-item" routerLink="/app/canvas" routerLinkActive="active">
        <span class="material-symbols-outlined">draw</span>
        <span>Canvas</span>
      </a>
      <button class="bottom-nav-item" (click)="sidebarOpen.update(v => !v)">
        <span class="material-symbols-outlined">menu</span>
        <span>Menu</span>
      </button>
    </nav>

    <app-timer-widget />
  `,
  styles: [`
    /* ── APP SHELL GRID ────────────────────────────── */
    .app-shell {
      display: grid;
      grid-template-columns: var(--sidebar-w) 1fr;
      height: 100dvh;
      overflow: hidden;
    }

    /* ── SIDEBAR ───────────────────────────────────── */
    .sidebar {
      display: flex;
      flex-direction: column;
      width: var(--sidebar-w);
      background: var(--sidebar-bg);
      border-right: 1px solid var(--border);
      overflow-y: auto;
      overflow-x: hidden;
      height: 100dvh;
      position: sticky;
      top: 0;
      z-index: 50;
      flex-shrink: 0;
      transition: transform var(--t2);
    }

    .sidebar-brand {
      display: flex;
      align-items: center;
      gap: 9px;
      padding: 14px 14px 12px;
      border-bottom: 1px solid var(--border);
      flex-shrink: 0;
    }

    .brand-logo {
      width: 28px;
      height: 28px;
      border-radius: var(--r-sm);
      background: var(--accent);
      color: var(--text-inv);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: -0.02em;
      flex-shrink: 0;
    }

    .brand-name {
      font-size: 15px;
      font-weight: 700;
      color: var(--text);
      letter-spacing: -0.01em;
    }

    /* ── NAV ITEMS ─────────────────────────────────── */
    .sidebar-nav {
      display: flex;
      flex-direction: column;
      gap: 1px;
      padding: 8px 8px;
      flex: 1;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 7px 9px;
      border-radius: var(--r-sm);
      color: var(--text-2);
      text-decoration: none;
      font-size: 13.5px;
      font-weight: 500;
      transition: background var(--t), color var(--t);

      &:hover { background: var(--surface-2); color: var(--text); }
      &.active { background: var(--accent-s); color: var(--accent); }
    }

    .nav-icon {
      font-size: 18px;
      flex-shrink: 0;
      opacity: 0.85;
    }

    .nav-label { flex: 1; }

    /* ── SIDEBAR FOOTER ────────────────────────────── */
    .sidebar-footer {
      padding: 12px 10px;
      border-top: 1px solid var(--border);
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    /* Audio usage widget */
    .audio-usage {
      padding: 10px 12px;
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: var(--r-sm);
      transition: border-color var(--t), background var(--t);

      &.warn { background: oklch(from var(--orange) l c h / 0.08); border-color: oklch(from var(--orange) l c h / 0.3); }
      &.full { background: oklch(from var(--red) l c h / 0.08);    border-color: oklch(from var(--red) l c h / 0.3); }
    }

    .audio-usage-hd {
      display: flex;
      align-items: center;
      gap: 5px;
      margin-bottom: 7px;
      color: var(--accent);

      .warn & { color: var(--orange); }
      .full &  { color: var(--red); }
    }

    .audio-usage-title {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-2);
      flex: 1;
    }

    .audio-usage-val {
      font-size: 11px;
      font-weight: 700;
      color: var(--text-3);
      font-variant-numeric: tabular-nums;
    }

    .audio-usage-track {
      height: 4px;
      background: var(--border);
      border-radius: 99px;
      overflow: hidden;
    }

    .audio-usage-fill {
      height: 100%;
      background: var(--accent);
      border-radius: 99px;
      transition: width 0.5s ease, background 0.3s;
      max-width: 100%;

      .warn & { background: var(--orange); }
      .full &  { background: var(--red); }
    }

    .audio-usage-msg {
      font-size: 11px;
      margin-top: 5px;
      &.warn { color: var(--orange); }
      &.full { color: var(--red); }
    }

    .plan-upgrade-hint {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 10px;
      font-size: 12px;
      color: var(--text-3);
      border-radius: var(--r-sm);
      border: 1px solid var(--border);
      margin-bottom: 4px;
    }

    .upgrade-link {
      margin-left: auto;
      font-size: 11px;
      font-weight: 600;
      color: var(--accent);
      text-decoration: none;
      &:hover { text-decoration: underline; }
    }

    /* User menu */
    .user-area { position: relative; }

    .user-menu-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 7px 8px;
      background: none;
      border: none;
      border-radius: var(--r-sm);
      cursor: pointer;
      transition: background var(--t);

      &:hover { background: var(--surface-2); }
    }

    .user-avatar {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: var(--accent);
      color: var(--text-inv);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
      flex-shrink: 0;
    }

    .user-info {
      display: flex;
      flex-direction: column;
      overflow: hidden;
      flex: 1;
      text-align: left;
    }

    .user-name {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .user-email {
      font-size: 11px;
      color: var(--text-3);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .user-dropdown {
      position: absolute;
      bottom: calc(100% + 6px);
      left: 0;
      right: 0;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--r);
      box-shadow: var(--sh-lg);
      overflow: hidden;
      z-index: 200;
      animation: fade-up 140ms ease;
    }

    .user-dropdown-item {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 9px 12px;
      font-family: inherit;
      font-size: 13px;
      font-weight: 500;
      color: var(--text);
      background: none;
      border: none;
      text-decoration: none;
      cursor: pointer;
      transition: background var(--t);

      &:hover { background: var(--surface-2); }
      &.danger { color: var(--red); }
      &.danger:hover { background: var(--red-s); }
    }

    .user-dropdown-sep {
      height: 1px;
      background: var(--border);
      margin: 2px 0;
    }

    /* ── MAIN WRAPPER ──────────────────────────────── */
    .main-wrapper {
      display: flex;
      flex-direction: column;
      overflow: hidden;
      min-width: 0;
    }

    /* ── TOPBAR ────────────────────────────────────── */
    .topbar {
      display: flex;
      align-items: center;
      gap: 8px;
      height: var(--topbar-h);
      padding: 0 14px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      flex-shrink: 0;
      position: sticky;
      top: 0;
      z-index: 40;
    }

    .topbar-menu-btn {
      display: none;
      flex-shrink: 0;
    }

    .topbar-search {
      display: flex;
      align-items: center;
      gap: 7px;
      flex: 1;
      max-width: 400px;
      height: 32px;
      padding: 0 10px;
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: var(--r-sm);
      transition: border-color var(--t), box-shadow var(--t);

      &:focus-within {
        border-color: var(--accent);
        box-shadow: 0 0 0 3px var(--accent-s);
      }
    }

    .search-icon { color: var(--text-3); flex-shrink: 0; }

    .search-input {
      flex: 1;
      background: none;
      border: none;
      outline: none;
      font-family: inherit;
      font-size: 13px;
      color: var(--text);

      &::placeholder { color: var(--text-3); }
    }

    .topbar-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-left: auto;
    }

    /* ── MAIN CONTENT ──────────────────────────────── */
    .main-content {
      flex: 1;
      overflow-y: auto;
      min-height: 0;
      background: var(--bg);

      &.no-pad { overflow: hidden; }
    }

    /* ── MOBILE OVERLAY ────────────────────────────── */
    .sidebar-overlay {
      display: none;
      position: fixed;
      inset: 0;
      background: oklch(0 0 0 / 0.45);
      z-index: 49;
    }

    /* ── BOTTOM NAV (mobile) ───────────────────────── */
    .bottom-nav {
      display: none;
      position: fixed;
      bottom: 0;
      left: 0;
      width: 100%;
      background: var(--surface);
      border-top: 1px solid var(--border);
      z-index: 200;
      justify-content: space-around;
      align-items: center;
      padding: 8px 0 max(16px, env(safe-area-inset-bottom));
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
      color: var(--text-3);
      font-size: 10px;
      font-family: inherit;
      text-decoration: none;
      padding: 4px 12px;
      border-radius: var(--r-sm);
      transition: color var(--t), background var(--t);

      .material-symbols-outlined { font-size: 22px; }

      &:hover { color: var(--text-2); }
      &.active { color: var(--accent); }
    }

    /* ── RESPONSIVE ────────────────────────────────── */
    @media (max-width: 768px) {
      .app-shell {
        grid-template-columns: 1fr;
      }

      .sidebar {
        position: fixed;
        top: 0;
        left: 0;
        height: 100dvh;
        z-index: 50;
        transform: translateX(-100%);
      }

      .app-shell.sidebar-open {
        .sidebar { transform: none; }
        .sidebar-overlay { display: block; }
      }

      .topbar-menu-btn { display: flex; }
      .bottom-nav { display: flex; }

      .main-content { padding-bottom: 72px; }
    }
  `],
})
export class ShellComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly audioApi = inject(AudioApiService);
  private readonly snackBar = inject(MatSnackBar);
  readonly planService = inject(PlanService);

  readonly user = this.authService.currentUser;
  readonly sidebarOpen = signal(window.innerWidth >= 768);
  readonly showUserMenu = signal(false);
  readonly audioUsage = signal<TranscriptionUsage | null>(null);

  searchQuery = '';

  readonly userInitial = computed(() =>
    this.user()?.name?.charAt(0)?.toUpperCase() ?? 'U'
  );

  readonly usagePct = computed(() => {
    const u = this.audioUsage();
    return u ? Math.min(100, Math.round((u.usedSeconds / u.limitSeconds) * 100)) : 0;
  });
  readonly usedMin = computed(() => Math.floor((this.audioUsage()?.usedSeconds ?? 0) / 60));
  readonly remMin = computed(() => Math.floor((this.audioUsage()?.remainingSeconds ?? 3600) / 60));

  readonly isCanvasRoute = computed(() => this.router.url.includes('/canvas/'));

  readonly navItems: NavItem[] = [
    { label: 'Dashboard', icon: 'dashboard',    route: '/app/dashboard' },
    { label: 'Inbox',     icon: 'inbox',         route: '/app/inbox' },
    { label: 'Projects',  icon: 'folder',        route: '/app/projects' },
    { label: 'Tasks',     icon: 'task_alt',      route: '/app/tasks' },
    { label: 'Kanban',    icon: 'view_kanban',   route: '/app/kanban' },
    { label: 'Canvas',    icon: 'draw',          route: '/app/canvas' },
    { label: 'Archive',   icon: 'inventory_2',   route: '/app/archive' },
    { label: 'Insights',  icon: 'insights',      route: '/app/insights' },
    { label: 'Sync',      icon: 'sync',          route: '/app/sync' },
    { label: 'Settings',  icon: 'settings',      route: '/app/settings' },
  ];

  ngOnInit(): void {
    this.audioApi.getUsage().subscribe((usage) => {
      this.audioUsage.set(usage);
      const pct = Math.round((usage.usedSeconds / usage.limitSeconds) * 100);
      if (pct >= 100) {
        this.snackBar.open('Transcription limit reached (60 min)', 'OK', { duration: 8000, panelClass: ['snack-error'] });
      } else if (pct >= 75) {
        this.snackBar.open(`⚠️ ${this.remMin()}min of transcription remaining`, 'OK', { duration: 6000, panelClass: ['snack-warn'] });
      }
    });
  }

  @HostListener('window:resize')
  onResize(): void {
    if (window.innerWidth >= 768) {
      this.sidebarOpen.set(true);
    }
  }

  @HostListener('document:click', ['$event'])
  onDocClick(e: MouseEvent): void {
    const target = e.target as HTMLElement;
    if (this.showUserMenu() && !target.closest('.user-area')) {
      this.showUserMenu.set(false);
    }
  }

  toggleUserMenu(e: MouseEvent): void {
    e.stopPropagation();
    this.showUserMenu.update(v => !v);
  }

  closeSidebarOnMobile(): void {
    if (window.innerWidth < 768) this.sidebarOpen.set(false);
  }

  doSearch(): void {
    const q = this.searchQuery.trim();
    if (q) {
      this.router.navigate(['/app/search'], { queryParams: { q } });
      this.searchQuery = '';
    }
  }

  logout(): void {
    this.showUserMenu.set(false);
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
