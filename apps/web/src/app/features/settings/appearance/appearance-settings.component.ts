import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ThemeService, THEME_PRESETS, type ThemeId } from '../../../core/services/theme.service';

type Density = 'comfortable' | 'compact';

@Component({
  selector: 'app-appearance-settings',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <button class="btn btn-ghost btn-sm" style="margin-bottom:8px;gap:5px" (click)="goBack()">
            <span class="material-symbols-outlined" style="font-size:16px">arrow_back</span>
            Back
          </button>
          <div class="page-title">Appearance</div>
          <div class="page-subtitle">Customize how Overthinking looks</div>
        </div>
      </div>

      <!-- Theme Presets -->
      <section class="ap-section">
        <div class="section-label">Theme Presets</div>
        <div class="theme-grid">
          @for (preset of presets; track preset.id) {
            <button
              class="theme-card"
              [class.selected]="themeService.current() === preset.id"
              (click)="applyTheme(preset.id)"
            >
              <div class="theme-preview"
                [style.background]="'linear-gradient(135deg, ' + preset.previewFrom + ' 0%, ' + preset.previewTo + ' 100%)'">
                <div class="theme-preview-lines">
                  <div class="tp-line tp-short"></div>
                  <div class="tp-line tp-full"></div>
                  <div class="tp-line tp-med"></div>
                  <div class="tp-dot" [style.background]="preset.accentColor"></div>
                </div>
              </div>
              <span class="theme-card-lbl">{{ preset.label }}</span>
              <span class="theme-card-desc">{{ preset.description }}</span>
            </button>
          }
        </div>
      </section>

      <!-- Density -->
      <section class="ap-section">
        <div class="section-label">Interface Density</div>
        <div class="density-row">
          <button
            class="chip"
            [class.active]="density() === 'comfortable'"
            (click)="setDensity('comfortable')"
          >Comfortable</button>
          <button
            class="chip"
            [class.active]="density() === 'compact'"
            (click)="setDensity('compact')"
          >Compact</button>
        </div>
        <p class="ap-hint">
          @if (density() === 'comfortable') { More spacing between elements — easier to scan. }
          @else { Tighter layout — more content visible at once. }
        </p>
      </section>

      <!-- Save -->
      <div class="ap-save">
        <button class="btn btn-secondary btn-sm" (click)="goBack()">Cancel</button>
        <button class="btn btn-primary" (click)="save()">Save Preferences</button>
      </div>
    </div>
  `,
  styles: [`
    .ap-section {
      display: flex;
      flex-direction: column;
      gap: 14px;
      margin-bottom: 32px;
    }

    .theme-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
    }

    @media (max-width: 768px) {
      .theme-grid { grid-template-columns: repeat(2, 1fr); }
    }

    .theme-card {
      background: none;
      border: 2px solid var(--border);
      border-radius: var(--r);
      padding: 0;
      cursor: pointer;
      overflow: hidden;
      transition: border-color var(--t), box-shadow var(--t);
      text-align: left;
      display: flex;
      flex-direction: column;

      &:hover { border-color: var(--border-2); box-shadow: var(--sh-sm); }
      &.selected { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-s); }
    }

    .theme-preview {
      height: 56px;
      padding: 10px;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      gap: 3px;
    }

    .theme-preview-lines {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .tp-line {
      height: 3px;
      border-radius: 99px;
      background: rgba(255,255,255,0.22);
    }
    .tp-short { width: 35%; }
    .tp-full  { width: 100%; }
    .tp-med   { width: 72%; }

    .tp-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      margin-top: 2px;
    }

    .theme-card-lbl {
      padding: 8px 10px 2px;
      font-size: 12.5px;
      font-weight: 600;
      color: var(--text);
    }

    .theme-card-desc {
      padding: 0 10px 9px;
      font-size: 11px;
      color: var(--text-3);
    }

    .density-row {
      display: flex;
      gap: 8px;
    }

    .ap-hint {
      font-size: 12.5px;
      color: var(--text-3);
      margin-top: -4px;
    }

    .ap-save {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      padding-top: 24px;
      border-top: 1px solid var(--border);
    }
  `],
})
export class AppearanceSettingsComponent {
  readonly themeService = inject(ThemeService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  readonly presets = THEME_PRESETS;

  readonly density = signal<Density>(
    (localStorage.getItem('overthinking_density') as Density) ?? 'comfortable'
  );

  applyTheme(id: ThemeId): void {
    this.themeService.apply(id);
  }

  setDensity(d: Density): void {
    this.density.set(d);
  }

  save(): void {
    localStorage.setItem('overthinking_density', this.density());
    this.snackBar.open('Preferences saved', 'OK', { duration: 3000 });
    this.goBack();
  }

  goBack(): void {
    this.router.navigate(['/app/settings']);
  }
}
