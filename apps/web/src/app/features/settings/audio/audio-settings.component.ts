import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AUDIO_DEFAULTS, DEFAULT_AUDIO_RETENTION_POLICY, AudioRetentionPolicy } from '@overthinking/audio';

type AudioQuality = 'better' | 'standard' | 'higher-compression';

const DURATION_OPTIONS = [
  { value: 300, label: '5 minutes' },
  { value: 600, label: '10 minutes' },
  { value: 1800, label: '30 minutes' },
  { value: 3600, label: '1 hour' },
  { value: 0, label: 'Unlimited' },
];

@Component({
  selector: 'app-audio-settings',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
  ],
  template: `
    <!-- Page Header -->
    <header class="page-header">
      <div class="header-left">
        <button class="back-btn" (click)="goBack()" aria-label="Go back">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <h1 class="page-title">Audio Settings</h1>
      </div>
    </header>

    <main class="page-main">

      <!-- Original Audio Handling Section -->
      <section class="settings-card">
        <div class="card-header">
          <h2 class="card-title">Original audio handling</h2>
          <p class="card-subtitle">Choose what happens to the raw audio file after transcription is complete.</p>
        </div>
        <div class="radio-group">

          <!-- Keep original -->
          <label
            class="radio-row"
            [class.radio-row--selected]="retentionPolicy() === 'keep'"
            (click)="selectRetentionPolicy('keep')"
          >
            <div class="radio-indicator" [class.radio-indicator--selected]="retentionPolicy() === 'keep'">
              <div class="radio-dot" [class.radio-dot--visible]="retentionPolicy() === 'keep'"></div>
            </div>
            <mat-icon class="radio-icon">keep</mat-icon>
            <span class="radio-label">Keep original audio</span>
          </label>

          <!-- Delete after transcription -->
          <label
            class="radio-row"
            [class.radio-row--selected]="retentionPolicy() === 'delete_after_transcription'"
            (click)="selectRetentionPolicy('delete_after_transcription')"
          >
            <div class="radio-indicator" [class.radio-indicator--selected]="retentionPolicy() === 'delete_after_transcription'">
              <div class="radio-dot" [class.radio-dot--visible]="retentionPolicy() === 'delete_after_transcription'"></div>
            </div>
            <mat-icon class="radio-icon radio-icon--warn">delete_forever</mat-icon>
            <span class="radio-label">Delete after transcription</span>
          </label>

          <!-- Ask me every time -->
          <label
            class="radio-row"
            [class.radio-row--selected]="retentionPolicy() === 'ask'"
            (click)="selectRetentionPolicy('ask')"
          >
            <div class="radio-indicator" [class.radio-indicator--selected]="retentionPolicy() === 'ask'">
              <div class="radio-dot" [class.radio-dot--visible]="retentionPolicy() === 'ask'"></div>
            </div>
            <mat-icon class="radio-icon">help_outline</mat-icon>
            <span class="radio-label">Ask me every time</span>
          </label>

        </div>
      </section>

      <!-- Recording Limit Section -->
      <section class="settings-card settings-card--row">
        <div class="card-header">
          <h2 class="card-title">Recording limit</h2>
          <p class="card-subtitle">Set a maximum duration for new recordings.</p>
        </div>
        <div class="select-wrapper">
          <mat-select
            [(ngModel)]="maxDuration"
            class="duration-select"
            panelClass="dark-panel"
          >
            @for (option of durationOptions; track option.value) {
              <mat-option [value]="option.value">{{ option.label }}</mat-option>
            }
          </mat-select>
        </div>
      </section>

      <!-- Compression Section -->
      <section class="settings-card">
        <div class="card-header">
          <h2 class="card-title">Compression</h2>
          <p class="card-subtitle">Adjust audio quality to save storage space.</p>
        </div>
        <div class="radio-group">

          <!-- Better quality -->
          <label
            class="radio-row radio-row--stacked"
            [class.radio-row--selected]="audioQuality() === 'better'"
            (click)="selectQuality('better')"
          >
            <div class="radio-indicator" [class.radio-indicator--selected]="audioQuality() === 'better'">
              <div class="radio-dot" [class.radio-dot--visible]="audioQuality() === 'better'"></div>
            </div>
            <mat-icon class="radio-icon">hd</mat-icon>
            <div class="radio-text">
              <span class="radio-label">Better quality</span>
              <span class="radio-desc">Largest files, best for raw analysis.</span>
            </div>
          </label>

          <!-- Standard (default) -->
          <label
            class="radio-row radio-row--stacked"
            [class.radio-row--selected]="audioQuality() === 'standard'"
            (click)="selectQuality('standard')"
          >
            <div class="radio-indicator" [class.radio-indicator--selected]="audioQuality() === 'standard'">
              <div class="radio-dot" [class.radio-dot--visible]="audioQuality() === 'standard'"></div>
            </div>
            <mat-icon class="radio-icon">tune</mat-icon>
            <div class="radio-text">
              <span class="radio-label">Standard</span>
              <span class="radio-desc">Balanced quality and file size.</span>
            </div>
          </label>

          <!-- Higher compression -->
          <label
            class="radio-row radio-row--stacked"
            [class.radio-row--selected]="audioQuality() === 'higher-compression'"
            (click)="selectQuality('higher-compression')"
          >
            <div class="radio-indicator" [class.radio-indicator--selected]="audioQuality() === 'higher-compression'">
              <div class="radio-dot" [class.radio-dot--visible]="audioQuality() === 'higher-compression'"></div>
            </div>
            <mat-icon class="radio-icon">compress</mat-icon>
            <div class="radio-text">
              <span class="radio-label">Higher compression</span>
              <span class="radio-desc">Smaller files, slightly lower audio clarity.</span>
            </div>
          </label>

        </div>
      </section>

      <!-- Save Button -->
      <div class="save-area">
        <button mat-flat-button color="primary" class="save-btn" (click)="saveSettings()">
          <mat-icon>save</mat-icon>
          Save settings
        </button>
      </div>

    </main>
  `,
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      background-color: var(--ot-background);
      color: var(--ot-on-surface);
      font-family: var(--ot-font);
    }

    /* ===== HEADER ===== */
    .page-header {
      position: sticky;
      top: 0;
      z-index: 40;
      background-color: var(--ot-surface);
      border-bottom: 1px solid var(--ot-outline-variant);
      padding: 8px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      transition: background-color 0.2s;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .back-btn {
      background: none;
      border: none;
      cursor: pointer;
      padding: 8px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--ot-on-surface-variant);
      transition: background-color 0.2s, color 0.2s;
    }

    .back-btn:hover {
      background-color: var(--ot-surface-container-high);
      color: var(--ot-on-surface);
    }

    .back-btn mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .page-title {
      font-size: 20px;
      font-weight: 700;
      letter-spacing: 0;
      color: var(--ot-primary);
      margin: 0;
    }

    /* ===== MAIN ===== */
    .page-main {
      flex: 1;
      max-width: 768px;
      width: 100%;
      margin: 0 auto;
      padding: 32px 16px 96px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    /* ===== CARD ===== */
    .settings-card {
      background-color: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 8px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .settings-card--row {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
    }

    .card-header {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .card-title {
      font-size: 18px;
      font-weight: 600;
      letter-spacing: 0;
      color: var(--ot-on-surface);
      margin: 0;
    }

    .card-subtitle {
      font-size: 13px;
      color: var(--ot-secondary);
      margin: 0;
    }

    /* ===== RADIO GROUP ===== */
    .radio-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 8px;
    }

    .radio-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      border-radius: 6px;
      border: 1px solid transparent;
      cursor: pointer;
      transition: background-color 0.15s, border-color 0.15s;
    }

    .radio-row--stacked {
      align-items: flex-start;
    }

    .radio-row:hover:not(.radio-row--selected) {
      background-color: var(--ot-surface-container-highest);
      border-color: var(--ot-outline-variant);
    }

    .radio-row--selected {
      background-color: var(--ot-surface-container-high);
      border-color: var(--ot-outline-variant);
    }

    .radio-indicator {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      border: 2px solid var(--ot-outline);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: border-color 0.15s;
    }

    .radio-indicator--selected {
      border-color: var(--ot-primary);
    }

    .radio-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background-color: var(--ot-primary);
      opacity: 0;
      transition: opacity 0.15s;
    }

    .radio-dot--visible { opacity: 1; }

    .radio-icon {
      font-size: 20px !important;
      width: 20px !important;
      height: 20px !important;
      color: var(--ot-on-surface-variant);
      flex-shrink: 0;
    }

    .radio-icon--warn { color: var(--ot-error); }

    .radio-label {
      font-size: 14px;
      color: var(--ot-on-surface);
    }

    .radio-text {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .radio-desc {
      font-size: 11px;
      color: var(--ot-secondary);
      margin-top: 2px;
    }

    /* ===== SELECT ===== */
    .select-wrapper {
      min-width: 192px;
    }

    .duration-select {
      width: 100%;
      background-color: var(--ot-surface-container-lowest);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 6px;
      color: var(--ot-on-surface);
    }

    /* ===== SAVE ===== */
    .save-area {
      padding-top: 24px;
    }

    .save-btn {
      font-weight: 600 !important;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .save-btn mat-icon {
      font-size: 18px !important;
      width: 18px !important;
      height: 18px !important;
    }
  `],
})
export class AudioSettingsComponent {
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  // Use AUDIO_DEFAULTS for the default duration
  readonly defaultDuration = AUDIO_DEFAULTS.maxDurationSeconds;

  readonly durationOptions = DURATION_OPTIONS;

  readonly retentionPolicy = signal<AudioRetentionPolicy>(
    (() => {
      const saved = localStorage.getItem('overthinking_audio_settings');
      if (saved) {
        try {
          return (JSON.parse(saved) as { retentionPolicy?: AudioRetentionPolicy }).retentionPolicy ?? DEFAULT_AUDIO_RETENTION_POLICY;
        } catch {
          return DEFAULT_AUDIO_RETENTION_POLICY;
        }
      }
      return DEFAULT_AUDIO_RETENTION_POLICY;
    })()
  );

  maxDuration: number = (() => {
    const saved = localStorage.getItem('overthinking_audio_settings');
    if (saved) {
      try {
        return (JSON.parse(saved) as { maxDuration?: number }).maxDuration ?? this.defaultDuration;
      } catch {
        return this.defaultDuration;
      }
    }
    return this.defaultDuration;
  })();

  readonly audioQuality = signal<AudioQuality>(
    (() => {
      const saved = localStorage.getItem('overthinking_audio_settings');
      if (saved) {
        try {
          return (JSON.parse(saved) as { quality?: AudioQuality }).quality ?? 'standard';
        } catch {
          return 'standard';
        }
      }
      return 'standard';
    })()
  );

  selectRetentionPolicy(policy: AudioRetentionPolicy): void {
    this.retentionPolicy.set(policy);
  }

  selectQuality(quality: AudioQuality): void {
    this.audioQuality.set(quality);
  }

  saveSettings(): void {
    const settings = {
      retentionPolicy: this.retentionPolicy(),
      maxDuration: this.maxDuration,
      quality: this.audioQuality(),
    };
    localStorage.setItem('overthinking_audio_settings', JSON.stringify(settings));
    this.snackBar.open('Settings saved', 'Dismiss', { duration: 3000 });
  }

  goBack(): void {
    this.router.navigate(['/app/settings']);
  }
}
