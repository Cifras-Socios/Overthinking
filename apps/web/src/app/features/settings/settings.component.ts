import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatListModule } from '@angular/material/list';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/auth/auth.service';
import { db } from '../../data-access/local-db/db';

type AudioRetentionPolicy = 'keep' | 'delete_after_transcription' | 'ask';
type Theme = 'dark' | 'light';

@Component({
  selector: 'app-settings',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatDialogModule,
    MatDividerModule,
    MatSlideToggleModule,
    MatListModule,
  ],
  template: `
    <div class="settings-container">
      <div class="page-header">
        <mat-icon>settings</mat-icon>
        <h1>Settings</h1>
      </div>

      <!-- Navigation Links -->
      <mat-nav-list class="settings-nav-list">
        <a mat-list-item routerLink="/app/settings/appearance" class="settings-nav-item">
          <mat-icon matListItemIcon>palette</mat-icon>
          <span matListItemTitle>Appearance</span>
          <mat-icon matListItemMeta>chevron_right</mat-icon>
        </a>
        <mat-divider></mat-divider>
        <a mat-list-item routerLink="/app/settings/audio" class="settings-nav-item">
          <mat-icon matListItemIcon>mic</mat-icon>
          <span matListItemTitle>Audio</span>
          <mat-icon matListItemMeta>chevron_right</mat-icon>
        </a>
      </mat-nav-list>

      <!-- Account Section -->
      <mat-card appearance="outlined" class="settings-card">
        <mat-card-header>
          <mat-icon mat-card-avatar>person</mat-icon>
          <mat-card-title>Account</mat-card-title>
          <mat-card-subtitle>Your profile information</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          @if (user()) {
            <div class="user-profile">
              <div class="user-avatar-lg">
                {{ user()!.name.charAt(0).toUpperCase() }}
              </div>
              <div class="user-info">
                <strong>{{ user()!.name }}</strong>
                <span>{{ user()!.email }}</span>
              </div>
            </div>
          }
        </mat-card-content>
        <mat-card-actions>
          <button mat-stroked-button color="warn" (click)="logout()">
            <mat-icon>logout</mat-icon>
            Sign Out
          </button>
        </mat-card-actions>
      </mat-card>

      <!-- Theme Section -->
      <mat-card appearance="outlined" class="settings-card">
        <mat-card-header>
          <mat-icon mat-card-avatar>palette</mat-icon>
          <mat-card-title>Appearance</mat-card-title>
          <mat-card-subtitle>Customize the app look</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <div class="setting-row">
            <div class="setting-info">
              <strong>Theme</strong>
              <span>Choose between light and dark mode</span>
            </div>
            <mat-select [(ngModel)]="selectedTheme" (ngModelChange)="applyTheme($event)" class="setting-select">
              <mat-option value="dark">Dark</mat-option>
              <mat-option value="light">Light</mat-option>
            </mat-select>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Audio Section -->
      <mat-card appearance="outlined" class="settings-card">
        <mat-card-header>
          <mat-icon mat-card-avatar>mic</mat-icon>
          <mat-card-title>Audio</mat-card-title>
          <mat-card-subtitle>Manage audio note storage</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <div class="setting-row">
            <div class="setting-info">
              <strong>Audio Retention</strong>
              <span>What to do with audio files after transcription</span>
            </div>
            <mat-select
              [(ngModel)]="audioRetentionPolicy"
              (ngModelChange)="saveAudioPolicy($event)"
              class="setting-select"
            >
              <mat-option value="keep">Keep audio files</mat-option>
              <mat-option value="delete_after_transcription">Delete after transcription</mat-option>
              <mat-option value="ask">Ask every time</mat-option>
            </mat-select>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Data Section -->
      <mat-card appearance="outlined" class="settings-card danger-card">
        <mat-card-header>
          <mat-icon mat-card-avatar class="danger-icon">warning</mat-icon>
          <mat-card-title>Data Management</mat-card-title>
          <mat-card-subtitle>Manage your local data</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <p class="warning-text">
            Clearing local data will remove all notes, tasks, projects, and canvas sessions
            stored on this device. This cannot be undone.
          </p>
        </mat-card-content>
        <mat-card-actions>
          @if (!confirmClear()) {
            <button mat-stroked-button color="warn" (click)="confirmClear.set(true)">
              <mat-icon>delete_forever</mat-icon>
              Clear Local Data
            </button>
          } @else {
            <div class="confirm-actions">
              <span class="confirm-text">Are you sure? This cannot be undone.</span>
              <button mat-stroked-button (click)="confirmClear.set(false)">Cancel</button>
              <button mat-raised-button color="warn" (click)="clearLocalData()">
                Yes, Delete Everything
              </button>
            </div>
          }
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [
    `
    .settings-container {
      max-width: 448px;
      margin: 0 auto;
      color: var(--ot-on-surface);
      font-family: var(--ot-font);
    }

    .settings-nav-list {
      margin-bottom: 24px;
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid var(--ot-outline-variant);
      background: var(--ot-surface-container);
    }

    .settings-nav-item {
      color: var(--ot-on-surface) !important;
      --mdc-list-list-item-label-text-color: var(--ot-on-surface);
      --mdc-list-list-item-leading-icon-color: var(--ot-on-surface-variant);
      --mdc-list-list-item-trailing-icon-color: var(--ot-on-surface-variant);
    }

    .page-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 24px;
    }

    .page-header h1 { margin: 0; font-size: 24px; font-weight: 700; }
    .page-header mat-icon { font-size: 28px; width: 28px; height: 28px; color: var(--ot-primary); }

    .settings-card {
      margin-bottom: 16px;
      border-radius: 8px !important;
      background: var(--ot-surface-container) !important;
      border-color: var(--ot-outline-variant) !important;
    }

    mat-card-content { padding: 16px !important; }
    mat-card-actions { padding: 8px 16px 16px !important; }

    .user-profile {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .user-avatar-lg {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: var(--ot-primary);
      color: var(--ot-on-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22px;
      font-weight: 700;
      flex-shrink: 0;
    }

    .user-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .user-info span {
      font-size: 13px;
      opacity: 0.6;
    }

    .setting-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .setting-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .setting-info span {
      font-size: 12px;
      opacity: 0.6;
    }

    .setting-select {
      min-width: 220px;
    }

    .danger-card {
      border-color: rgba(239, 68, 68, 0.35) !important;
    }

    .danger-icon { color: var(--ot-error); }

    .warning-text {
      font-size: 13px;
      line-height: 1.6;
      color: var(--ot-on-surface-variant);
      margin: 0;
    }

    .confirm-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .confirm-text {
      font-size: 13px;
      color: var(--ot-error);
    }
  `,
  ],
})
export class SettingsComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  readonly user = this.authService.currentUser;
  readonly confirmClear = signal(false);

  selectedTheme: Theme =
    (localStorage.getItem('overthinking_theme') as Theme) ?? 'dark';
  audioRetentionPolicy: AudioRetentionPolicy =
    (localStorage.getItem('overthinking_audio_policy') as AudioRetentionPolicy) ??
    'keep';

  applyTheme(theme: Theme): void {
    localStorage.setItem('overthinking_theme', theme);
    document.body.classList.toggle('light-theme', theme === 'light');
  }

  saveAudioPolicy(policy: AudioRetentionPolicy): void {
    localStorage.setItem('overthinking_audio_policy', policy);
  }

  async clearLocalData(): Promise<void> {
    await db.notes.clear();
    await db.tasks.clear();
    await db.projects.clear();
    await db.canvasSessions.clear();
    await db.syncQueue.clear();

    this.confirmClear.set(false);
    this.snackBar.open('Local data cleared', 'Dismiss', { duration: 3000 });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
