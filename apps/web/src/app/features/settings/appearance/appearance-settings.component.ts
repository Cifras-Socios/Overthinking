import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';

type ColorScheme = 'light' | 'dark' | 'system';
type ThemePreset = 'calm-mind' | 'deep-focus' | 'paper-desk' | 'midnight-board' | 'amazon-breeze';
type AccentColor = 'violet' | 'blue' | 'teal' | 'green' | 'orange' | string;
type Density = 'comfortable' | 'compact';

interface ThemePresetOption {
  id: ThemePreset;
  name: string;
  gradient: string;
  accentColor: string;
}

@Component({
  selector: 'app-appearance-settings',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  template: `
    <!-- Page Header -->
    <header class="page-header">
      <div class="header-left">
        <button class="back-btn" (click)="goBack()" aria-label="Go back">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <h1 class="page-title">Appearance</h1>
      </div>
    </header>

    <main class="page-main">

      <!-- Color Scheme Section -->
      <section class="section">
        <h2 class="section-label">Color Scheme</h2>
        <div class="scheme-grid">

          <!-- Light -->
          <button
            class="scheme-card"
            [class.scheme-card--selected]="colorScheme() === 'light'"
            (click)="selectColorScheme('light')"
          >
            @if (colorScheme() === 'light') {
              <mat-icon class="selected-check">check_circle</mat-icon>
            }
            <div class="scheme-icon" [class.scheme-icon--selected]="colorScheme() === 'light'">
              <mat-icon>light_mode</mat-icon>
            </div>
            <span class="scheme-label" [class.scheme-label--selected]="colorScheme() === 'light'">Light</span>
          </button>

          <!-- Dark -->
          <button
            class="scheme-card"
            [class.scheme-card--selected]="colorScheme() === 'dark'"
            (click)="selectColorScheme('dark')"
          >
            @if (colorScheme() === 'dark') {
              <mat-icon class="selected-check">check_circle</mat-icon>
            }
            <div class="scheme-icon" [class.scheme-icon--selected]="colorScheme() === 'dark'">
              <mat-icon>dark_mode</mat-icon>
            </div>
            <span class="scheme-label" [class.scheme-label--selected]="colorScheme() === 'dark'">Dark</span>
          </button>

          <!-- System -->
          <button
            class="scheme-card"
            [class.scheme-card--selected]="colorScheme() === 'system'"
            (click)="selectColorScheme('system')"
          >
            @if (colorScheme() === 'system') {
              <mat-icon class="selected-check">check_circle</mat-icon>
            }
            <div class="scheme-icon" [class.scheme-icon--selected]="colorScheme() === 'system'">
              <mat-icon>settings_brightness</mat-icon>
            </div>
            <span class="scheme-label" [class.scheme-label--selected]="colorScheme() === 'system'">System</span>
          </button>

        </div>
      </section>

      <!-- Theme Presets Section -->
      <section class="section">
        <h2 class="section-label">Theme Presets</h2>
        <div class="presets-grid">
          @for (preset of themePresets; track preset.id) {
            <button
              class="preset-card"
              (click)="selectPreset(preset.id)"
            >
              <div
                class="preset-preview"
                [class.preset-preview--selected]="selectedPreset() === preset.id"
                [style.background]="preset.gradient"
              >
                @if (selectedPreset() === preset.id) {
                  <div class="preset-check-overlay">
                    <mat-icon class="preset-check">check_circle</mat-icon>
                  </div>
                }
                <!-- Mini UI lines -->
                <div class="preset-ui-lines">
                  <div class="ui-line ui-line--short"></div>
                  <div class="ui-line ui-line--full"></div>
                  <div class="ui-line ui-line--med"></div>
                  <div class="ui-dot" [style.background-color]="preset.accentColor"></div>
                </div>
              </div>
              <span class="preset-name" [class.preset-name--selected]="selectedPreset() === preset.id">
                {{ preset.name }}
              </span>
            </button>
          }
        </div>
      </section>

      <!-- Accent Color + Density Row -->
      <div class="two-col-row">

        <!-- Accent Color Section -->
        <section class="section">
          <h2 class="section-label">Accent Color</h2>
          <div class="accent-row">
            <!-- Violet (selected by default) -->
            <button
              class="color-swatch"
              [class.color-swatch--selected]="accentColor() === 'violet'"
              style="background-color: var(--ot-primary)"
              (click)="selectAccent('violet')"
              aria-label="Violet accent"
            >
              @if (accentColor() === 'violet') {
                <mat-icon class="swatch-check">check</mat-icon>
              }
            </button>
            <!-- Blue -->
            <button
              class="color-swatch"
              [class.color-swatch--selected]="accentColor() === 'blue'"
              style="background-color: #1976d2"
              (click)="selectAccent('blue')"
              aria-label="Blue accent"
            >
              @if (accentColor() === 'blue') {
                <mat-icon class="swatch-check">check</mat-icon>
              }
            </button>
            <!-- Teal -->
            <button
              class="color-swatch"
              [class.color-swatch--selected]="accentColor() === 'teal'"
              style="background-color: #00897b"
              (click)="selectAccent('teal')"
              aria-label="Teal accent"
            >
              @if (accentColor() === 'teal') {
                <mat-icon class="swatch-check">check</mat-icon>
              }
            </button>
            <!-- Green -->
            <button
              class="color-swatch"
              [class.color-swatch--selected]="accentColor() === 'green'"
              style="background-color: #388e3c"
              (click)="selectAccent('green')"
              aria-label="Green accent"
            >
              @if (accentColor() === 'green') {
                <mat-icon class="swatch-check">check</mat-icon>
              }
            </button>
            <!-- Orange -->
            <button
              class="color-swatch"
              [class.color-swatch--selected]="accentColor() === 'orange'"
              style="background-color: #f57c00"
              (click)="selectAccent('orange')"
              aria-label="Orange accent"
            >
              @if (accentColor() === 'orange') {
                <mat-icon class="swatch-check">check</mat-icon>
              }
            </button>

            <div class="swatch-divider"></div>

            <!-- Custom -->
            <button class="color-swatch color-swatch--custom" aria-label="Custom color">
              <mat-icon>add</mat-icon>
            </button>
          </div>
        </section>

        <!-- Interface Density Section -->
        <section class="section">
          <h2 class="section-label">Interface Density</h2>
          <div class="density-toggle">
            <button
              class="density-btn"
              [class.density-btn--active]="density() === 'comfortable'"
              (click)="selectDensity('comfortable')"
            >
              Comfortable
            </button>
            <button
              class="density-btn"
              [class.density-btn--active]="density() === 'compact'"
              (click)="selectDensity('compact')"
            >
              Compact
            </button>
          </div>
        </section>

      </div>

      <!-- Save Button -->
      <div class="save-area">
        <button mat-flat-button color="primary" class="save-btn" (click)="savePreferences()">
          Save Preferences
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
      padding: 12px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .back-btn {
      background: none;
      border: none;
      cursor: pointer;
      padding: 8px;
      margin-left: -8px;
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
      max-width: 900px;
      width: 100%;
      margin: 0 auto;
      padding: 32px 16px 48px;
      display: flex;
      flex-direction: column;
      gap: 48px;
    }

    /* ===== SECTION ===== */
    .section {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .section-label {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0;
      text-transform: uppercase;
      color: var(--ot-secondary);
      margin: 0;
    }

    /* ===== COLOR SCHEME ===== */
    .scheme-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
    }

    @media (max-width: 600px) {
      .scheme-grid { grid-template-columns: 1fr; }
    }

    .scheme-card {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 24px;
      border-radius: 8px;
      background-color: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      cursor: pointer;
      transition: all 0.2s;
      overflow: hidden;
    }

    .scheme-card:hover:not(.scheme-card--selected) {
      background-color: var(--ot-surface-container-high);
      border-color: var(--ot-outline);
      color: var(--ot-on-surface);
    }

    .scheme-card--selected {
      border: 2px solid var(--ot-primary);
      box-shadow: 0 0 15px rgba(167, 139, 250, 0.1);
    }

    .selected-check {
      position: absolute;
      top: 10px;
      right: 10px;
      font-size: 16px !important;
      width: 16px !important;
      height: 16px !important;
      color: var(--ot-primary);
    }

    .scheme-icon {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background-color: var(--ot-surface-container-highest);
      border: 1px solid var(--ot-outline-variant);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--ot-on-surface-variant);
    }

    .scheme-icon--selected {
      background-color: rgba(167, 139, 250, 0.1);
      border-color: rgba(167, 139, 250, 0.3);
    }

    .scheme-icon--selected mat-icon { color: var(--ot-primary); }

    .scheme-label {
      font-size: 14px;
      font-weight: 500;
      color: var(--ot-on-surface-variant);
    }

    .scheme-label--selected { color: var(--ot-primary); }

    /* ===== PRESETS ===== */
    .presets-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 16px;
    }

    @media (max-width: 700px) {
      .presets-grid { grid-template-columns: repeat(2, 1fr); }
    }

    .preset-card {
      background: none;
      border: none;
      cursor: pointer;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
      align-items: center;
    }

    .preset-preview {
      position: relative;
      width: 100%;
      aspect-ratio: 16/9;
      border-radius: 6px;
      border: 1px solid var(--ot-outline-variant);
      overflow: hidden;
      transition: border-color 0.2s;
      display: flex;
      flex-direction: column;
    }

    .preset-card:hover .preset-preview:not(.preset-preview--selected) {
      border-color: var(--ot-outline);
    }

    .preset-preview--selected {
      border: 2px solid var(--ot-primary);
      box-shadow: 0 0 10px rgba(167, 139, 250, 0.15);
    }

    .preset-check-overlay {
      position: absolute;
      top: 4px;
      right: 4px;
      z-index: 2;
    }

    .preset-check {
      font-size: 12px !important;
      width: 12px !important;
      height: 12px !important;
      color: var(--ot-primary);
    }

    .preset-ui-lines {
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      height: 100%;
    }

    .ui-line {
      height: 4px;
      border-radius: 2px;
      background: rgba(255, 255, 255, 0.15);
    }
    .ui-line--short { width: 33%; }
    .ui-line--full { width: 100%; }
    .ui-line--med { width: 80%; }

    .ui-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      margin-top: auto;
      align-self: flex-end;
    }

    .preset-name {
      font-size: 11px;
      font-weight: 500;
      color: var(--ot-on-surface-variant);
      text-align: center;
      transition: color 0.2s;
    }

    .preset-card:hover .preset-name { color: var(--ot-on-surface); }
    .preset-name--selected { color: var(--ot-primary); }

    /* ===== TWO COL ===== */
    .two-col-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 48px;
    }

    @media (max-width: 600px) {
      .two-col-row { grid-template-columns: 1fr; gap: 32px; }
    }

    /* ===== ACCENT COLORS ===== */
    .accent-row {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .color-swatch {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.15s;
      position: relative;
    }

    .color-swatch:hover { transform: scale(1.1); }

    .color-swatch--selected {
      outline: 2px solid currentColor;
      outline-offset: 3px;
    }

    .swatch-check {
      font-size: 14px !important;
      width: 14px !important;
      height: 14px !important;
      color: var(--ot-on-surface);
    }

    .color-swatch--custom {
      background: none !important;
      border: 1px dashed var(--ot-outline) !important;
      color: var(--ot-on-surface-variant);
      transition: border-color 0.2s, color 0.2s;
    }

    .color-swatch--custom:hover {
      border-color: var(--ot-primary) !important;
      color: var(--ot-primary);
      transform: none;
    }

    .color-swatch--custom mat-icon {
      font-size: 18px !important;
      width: 18px !important;
      height: 18px !important;
    }

    .swatch-divider {
      width: 1px;
      height: 24px;
      background-color: var(--ot-outline-variant);
      margin: 0 4px;
    }

    /* ===== DENSITY ===== */
    .density-toggle {
      display: flex;
      padding: 4px;
      background-color: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 8px;
      width: fit-content;
    }

    .density-btn {
      background: none;
      border: none;
      cursor: pointer;
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      color: var(--ot-on-surface-variant);
      transition: all 0.15s;
    }

    .density-btn:hover:not(.density-btn--active) { color: var(--ot-on-surface); }

    .density-btn--active {
      background-color: var(--ot-surface-container-high);
      color: var(--ot-on-surface);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
    }

    /* ===== SAVE ===== */
    .save-area {
      padding-top: 24px;
      border-top: 1px solid var(--ot-outline-variant);
      display: flex;
      justify-content: flex-end;
    }

    .save-btn {
      font-weight: 600 !important;
    }
  `],
})
export class AppearanceSettingsComponent {
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  readonly colorScheme = signal<ColorScheme>(
    (localStorage.getItem('overthinking_theme') as ColorScheme) ?? 'dark'
  );

  readonly selectedPreset = signal<ThemePreset>(
    (localStorage.getItem('overthinking_theme_preset') as ThemePreset) ?? 'deep-focus'
  );

  readonly accentColor = signal<AccentColor>(
    localStorage.getItem('overthinking_accent') ?? 'violet'
  );

  readonly density = signal<Density>(
    (localStorage.getItem('overthinking_density') as Density) ?? 'comfortable'
  );

  readonly themePresets: ThemePresetOption[] = [
    {
      id: 'calm-mind',
      name: 'Calm Mind',
      gradient: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
      accentColor: 'rgba(96, 165, 250, 0.8)',
    },
    {
      id: 'deep-focus',
      name: 'Deep Focus',
      gradient: 'linear-gradient(135deg, #0d0d0d 0%, #1a1a1a 100%)',
      accentColor: '#a78bfa',
    },
    {
      id: 'paper-desk',
      name: 'Paper Desk',
      gradient: 'linear-gradient(135deg, #f5f0e8 0%, #ede8dc 100%)',
      accentColor: 'rgba(217, 119, 6, 0.8)',
    },
    {
      id: 'midnight-board',
      name: 'Midnight Board',
      gradient: 'linear-gradient(135deg, #050507 0%, #0d0d14 100%)',
      accentColor: 'rgba(99, 102, 241, 0.8)',
    },
    {
      id: 'amazon-breeze',
      name: 'Amazon Breeze',
      gradient: 'linear-gradient(135deg, #0a2a1a 0%, #0d3520 100%)',
      accentColor: 'rgba(52, 211, 153, 0.8)',
    },
  ];

  selectColorScheme(scheme: ColorScheme): void {
    this.colorScheme.set(scheme);
    if (scheme === 'light') {
      document.body.classList.add('light');
      document.body.classList.remove('dark');
    } else if (scheme === 'dark') {
      document.body.classList.add('dark');
      document.body.classList.remove('light');
    }
  }

  selectPreset(preset: ThemePreset): void {
    this.selectedPreset.set(preset);
  }

  selectAccent(color: AccentColor): void {
    this.accentColor.set(color);
  }

  selectDensity(density: Density): void {
    this.density.set(density);
  }

  savePreferences(): void {
    localStorage.setItem('overthinking_theme', this.colorScheme());
    localStorage.setItem('overthinking_theme_preset', this.selectedPreset());
    localStorage.setItem('overthinking_accent', this.accentColor());
    localStorage.setItem('overthinking_density', this.density());
    this.snackBar.open('Preferences saved', 'Dismiss', { duration: 3000 });
  }

  goBack(): void {
    this.router.navigate(['/app/settings']);
  }
}
