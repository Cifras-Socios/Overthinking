import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import type { Project } from '@overthinking/domain';
import { ProjectsApiService } from '../../data-access/api-clients/projects-api.service';

@Component({
  selector: 'app-create-task-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  template: `
    <div class="dialog-wrap">
      <div class="dialog-head">
        <span class="dialog-title">New Task</span>
        <button class="btn btn-ghost btn-icon btn-sm" type="button" (click)="dialogRef.close()">
          <span class="material-symbols-outlined" style="font-size:18px">close</span>
        </button>
      </div>

      <form [formGroup]="form" (ngSubmit)="submit()" class="dialog-body">
        <div class="field">
          <label class="field-label">Title *</label>
          <input class="input" formControlName="title" placeholder="Task title" />
          @if (form.get('title')?.hasError('required') && form.get('title')?.touched) {
            <span class="field-error">Title is required</span>
          }
        </div>

        <div class="field">
          <label class="field-label">Description</label>
          <textarea class="input textarea" formControlName="description" rows="2" placeholder="Optional description"></textarea>
        </div>

        <div class="row-2">
          <div class="field">
            <label class="field-label">Priority</label>
            <select class="input select" formControlName="priority">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div class="field">
            <label class="field-label">Due Date</label>
            <input class="input" type="date" formControlName="dueDate" />
          </div>
        </div>

        <div class="field">
          <label class="field-label">Project (optional)</label>
          <select class="input select" formControlName="projectId">
            <option value="">None</option>
            @for (project of projects(); track project.id) {
              <option [value]="project.id">{{ project.name }}</option>
            }
          </select>
        </div>
      </form>

      <div class="dialog-footer">
        <button class="btn btn-ghost" type="button" (click)="dialogRef.close()">Cancel</button>
        <button class="btn btn-primary" type="button" [disabled]="form.invalid" (click)="submit()">
          Create Task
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
      min-width: 400px;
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

    .row-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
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
export class CreateTaskDialogComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<CreateTaskDialogComponent>);
  private readonly fb = inject(FormBuilder);
  private readonly projectsApi = inject(ProjectsApiService);

  readonly projects = signal<Project[]>([]);

  readonly form: FormGroup = this.fb.group({
    title: ['', Validators.required],
    description: [''],
    priority: ['medium'],
    dueDate: [null],
    projectId: [''],
  });

  ngOnInit(): void {
    this.projectsApi.getAll().subscribe({ next: (projects) => this.projects.set(projects) });
  }

  submit(): void {
    if (this.form.invalid) return;
    this.dialogRef.close(this.form.value);
  }
}
