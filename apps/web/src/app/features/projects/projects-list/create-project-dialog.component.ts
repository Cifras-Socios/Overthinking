import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';

const PRESET_COLORS = [
  '#a78bfa', '#ef4444', '#f97316', '#eab308', '#34d399', '#3b82f6',
];

@Component({
  selector: 'app-create-project-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  template: `
    <div class="dialog-wrap">
      <div class="dialog-head">
        <span class="dialog-title">New Project</span>
        <button class="btn btn-ghost btn-icon btn-sm" type="button" (click)="dialogRef.close()">
          <span class="material-symbols-outlined" style="font-size:18px">close</span>
        </button>
      </div>

      <form [formGroup]="form" (ngSubmit)="submit()" class="dialog-body">
        <div class="field">
          <label class="field-label">Project Name *</label>
          <input class="input" formControlName="name" placeholder="My Project" />
          @if (form.get('name')?.hasError('required') && form.get('name')?.touched) {
            <span class="field-error">Name is required</span>
          }
        </div>

        <div class="field">
          <label class="field-label">Description (optional)</label>
          <textarea class="input textarea" formControlName="description" rows="2" placeholder="What's this project about?"></textarea>
        </div>

        <div class="field">
          <label class="field-label">Color</label>
          <div class="color-grid">
            @for (color of presetColors; track color) {
              <button
                type="button"
                class="color-swatch"
                [style.background]="color"
                [class.selected]="form.get('color')?.value === color"
                (click)="form.get('color')?.setValue(color)"
              >
                @if (form.get('color')?.value === color) {
                  <span class="material-symbols-outlined" style="font-size:14px;color:#fff">check</span>
                }
              </button>
            }
          </div>
        </div>
      </form>

      <div class="dialog-footer">
        <button class="btn btn-ghost" type="button" (click)="dialogRef.close()">Cancel</button>
        <button class="btn btn-primary" type="button" [disabled]="form.invalid" (click)="submit()">
          Create Project
        </button>
      </div>
    </div>
  `,
  styles: [`
    .dialog-wrap {
      display: flex;
      flex-direction: column;
      background: var(--surface);
      border-radius: var(--r-lg);
      min-width: 360px;
      max-width: 95vw;
    }

    .dialog-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 20px;
      border-bottom: 1px solid var(--border);
    }

    .dialog-title {
      font-size: 16px;
      font-weight: 700;
      color: var(--text);
    }

    .dialog-body {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .color-grid {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      margin-top: 4px;
    }

    .color-swatch {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 3px solid transparent;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform var(--t), border-color var(--t);
      outline: none;

      &:hover { transform: scale(1.12); }
      &.selected { border-color: var(--text); }
    }

    .dialog-footer {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      padding: 12px 20px;
      border-top: 1px solid var(--border);
    }

    .field-error {
      font-size: 11.5px;
      color: var(--red);
      margin-top: 3px;
    }
  `],
})
export class CreateProjectDialogComponent {
  readonly dialogRef = inject(MatDialogRef<CreateProjectDialogComponent>);
  private readonly fb = inject(FormBuilder);

  readonly presetColors = PRESET_COLORS;

  readonly form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    description: [''],
    color: [PRESET_COLORS[0]],
  });

  submit(): void {
    if (this.form.invalid) return;
    this.dialogRef.close(this.form.value);
  }
}
