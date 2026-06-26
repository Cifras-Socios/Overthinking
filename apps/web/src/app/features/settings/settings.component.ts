import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/auth/auth.service';
import { db } from '../../data-access/local-db/db';

type AudioRetentionPolicy = 'keep' | 'delete_after_transcription' | 'ask';

@Component({
  selector: 'app-settings',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <div class="page-title">Settings</div>
          <div class="page-subtitle">App preferences and account</div>
        </div>
      </div>

      <!-- Navigation links -->
      <div class="settings-nav card" style="margin-bottom:20px">
        <a class="settings-nav-item" routerLink="/app/settings/appearance">
          <span class="material-symbols-outlined" style="font-size:18px;color:var(--accent)">palette</span>
          <div class="settings-nav-info">
            <span class="settings-nav-title">Appearance</span>
            <span class="settings-nav-desc">Themes, colors, density</span>
          </div>
          <span class="material-symbols-outlined" style="font-size:16px;color:var(--text-3)">chevron_right</span>
        </a>
        <div class="settings-nav-sep"></div>
        <a class="settings-nav-item" routerLink="/app/settings/audio">
          <span class="material-symbols-outlined" style="font-size:18px;color:var(--accent)">mic</span>
          <div class="settings-nav-info">
            <span class="settings-nav-title">Audio</span>
            <span class="settings-nav-desc">Recording & transcription</span>
          </div>
          <span class="material-symbols-outlined" style="font-size:16px;color:var(--text-3)">chevron_right</span>
        </a>
      </div>

      <!-- Account -->
      <div class="settings-section">
        <div class="section-label">Account</div>
        <div class="card card-pad">
          @if (user(); as u) {
            <div class="account-row">
              <div class="account-avatar">{{ u.name.charAt(0).toUpperCase() }}</div>
              <div class="account-info">
                <strong class="account-name">{{ u.name }}</strong>
                <span class="account-email">{{ u.email }}</span>
              </div>
            </div>
          }
          <div style="margin-top:14px;padding-top:14px;border-top:1px solid var(--border)">
            <button class="btn btn-danger btn-sm" (click)="logout()">
              <span class="material-symbols-outlined" style="font-size:15px">logout</span>
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <!-- Audio -->
      <div class="settings-section">
        <div class="section-label">Audio</div>
        <div class="card card-pad">
          <div class="settings-row">
            <div class="settings-row-label">
              <span class="settings-row-title">Audio Retention</span>
              <span class="settings-row-desc">What to do with audio after transcription</span>
            </div>
            <select class="input select" [(ngModel)]="audioRetentionPolicy" (ngModelChange)="saveAudioPolicy($event)" style="min-width:200px">
              <option value="keep">Keep audio files</option>
              <option value="delete_after_transcription">Delete after transcription</option>
              <option value="ask">Ask every time</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Data Management -->
      <div class="settings-section">
        <div class="section-label">Data Management</div>
        <div class="card card-pad danger-zone">
          <div class="settings-row" style="align-items:flex-start">
            <div class="settings-row-label">
              <span class="settings-row-title">Export Data</span>
              <span class="settings-row-desc">Download all notes, tasks and projects as JSON</span>
            </div>
            <button class="btn btn-secondary btn-sm" (click)="exportData()">
              <span class="material-symbols-outlined" style="font-size:15px">download</span>
              Export JSON
            </button>
          </div>
          <div style="height:1px;background:var(--border);margin:12px 0"></div>
          <div class="settings-row" style="align-items:flex-start">
            <div class="settings-row-label">
              <span class="settings-row-title" style="color:var(--red)">Clear Local Data</span>
              <span class="settings-row-desc">Removes all data stored on this device. Cannot be undone.</span>
            </div>
            @if (!confirmClear()) {
              <button class="btn btn-danger btn-sm" (click)="confirmClear.set(true)">
                <span class="material-symbols-outlined" style="font-size:15px">delete_forever</span>
                Clear Data
              </button>
            } @else {
              <div class="confirm-row">
                <span style="font-size:12.5px;color:var(--red)">Are you sure?</span>
                <button class="btn btn-ghost btn-sm" (click)="confirmClear.set(false)">Cancel</button>
                <button class="btn btn-danger btn-sm" (click)="clearLocalData()">Yes, Delete</button>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .settings-section {
      margin-bottom: 20px;
    }

    .settings-nav {
      overflow: hidden;
    }

    .settings-nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 13px 16px;
      text-decoration: none;
      cursor: pointer;
      transition: background var(--t);

      &:hover { background: var(--surface-2); }
    }

    .settings-nav-sep {
      height: 1px;
      background: var(--border);
      margin: 0 16px;
    }

    .settings-nav-info {
      display: flex;
      flex-direction: column;
      gap: 1px;
      flex: 1;
    }

    .settings-nav-title {
      font-size: 13.5px;
      font-weight: 500;
      color: var(--text);
    }

    .settings-nav-desc {
      font-size: 12px;
      color: var(--text-3);
    }

    .account-row {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .account-avatar {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: var(--accent);
      color: var(--text-inv);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      font-weight: 700;
      flex-shrink: 0;
    }

    .account-info { display: flex; flex-direction: column; gap: 2px; }
    .account-name { font-size: 14px; }
    .account-email { font-size: 12.5px; color: var(--text-3); }

    .settings-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .settings-row-label {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .settings-row-title {
      font-size: 13.5px;
      font-weight: 500;
      color: var(--text);
    }

    .settings-row-desc {
      font-size: 12px;
      color: var(--text-3);
    }

    .danger-zone {
      border-color: oklch(from var(--red) l c h / 0.3);
    }

    .confirm-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }
  `],
})
export class SettingsComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  readonly user = this.authService.currentUser;
  readonly confirmClear = signal(false);

  audioRetentionPolicy: AudioRetentionPolicy =
    (localStorage.getItem('overthinking_audio_policy') as AudioRetentionPolicy) ?? 'keep';

  saveAudioPolicy(policy: AudioRetentionPolicy): void {
    localStorage.setItem('overthinking_audio_policy', policy);
  }

  async exportData(): Promise<void> {
    const [notes, tasks, projects, canvasSessions] = await Promise.all([
      db.notes.toArray(),
      db.tasks.toArray(),
      db.projects.toArray(),
      db.canvasSessions.toArray(),
    ]);
    const payload = { exportedAt: new Date().toISOString(), version: '1.0', data: { notes, tasks, projects, canvasSessions } };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `overthinking-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async clearLocalData(): Promise<void> {
    await db.notes.clear();
    await db.tasks.clear();
    await db.projects.clear();
    await db.canvasSessions.clear();
    await db.syncQueue.clear();
    this.confirmClear.set(false);
    this.snackBar.open('Local data cleared', 'OK', { duration: 3000 });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
