import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

const PRESET_COLORS = [
  '#a78bfa', '#ef4444', '#f97316', '#eab308', '#34d399', '#3b82f6',
];

@Component({
  selector: 'app-create-project-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <h2 mat-dialog-title>New Project</h2>
    <mat-dialog-content>
      <form [formGroup]="form" id="createProjectForm" (ngSubmit)="submit()">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Project Name</mat-label>
          <input matInput formControlName="name" placeholder="My Project" />
          @if (form.get('name')?.hasError('required') && form.get('name')?.touched) {
            <mat-error>Name is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Description (optional)</mat-label>
          <textarea matInput formControlName="description" rows="2"></textarea>
        </mat-form-field>

        <div class="color-section">
          <label class="color-label">Color</label>
          <div class="color-grid">
            @for (color of presetColors; track color) {
              <button
                type="button"
                class="color-btn"
                [style.background]="color"
                [class.selected]="form.get('color')?.value === color"
                (click)="form.get('color')?.setValue(color)"
              >
                @if (form.get('color')?.value === color) {
                  <mat-icon>check</mat-icon>
                }
              </button>
            }
          </div>
        </div>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button
        mat-raised-button
        color="primary"
        form="createProjectForm"
        type="submit"
        [disabled]="form.invalid"
      >
        Create Project
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `
    .full-width { width: 100%; }
    mat-dialog-content { display: flex; flex-direction: column; gap: 4px; min-width: 360px; }
    .color-section { margin-top: 8px; }
    .color-label { font-size: 12px; opacity: 0.6; display: block; margin-bottom: 8px; }
    .color-grid { display: flex; gap: 10px; flex-wrap: wrap; }
    .color-btn {
      width: 36px; height: 36px; border-radius: 50%; border: 3px solid transparent;
      cursor: pointer; display: flex; align-items: center; justify-content: center;
      transition: transform 0.2s;
    }
    .color-btn:hover { transform: scale(1.15); }
    .color-btn.selected { border-color: white; }
    .color-btn mat-icon { font-size: 16px; width: 16px; height: 16px; color: white; }
  `,
  ],
})
export class CreateProjectDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<CreateProjectDialogComponent>);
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
