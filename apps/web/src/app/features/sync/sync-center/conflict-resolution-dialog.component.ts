import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

interface ConflictDialogData {
  id: string;
  entityType: string;
  entityId: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-conflict-resolution-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <mat-icon class="conflict-icon">sync_problem</mat-icon>
        <h2 class="dialog-title">Conflict found for {{ data.label }}</h2>
      </div>

      <div class="dialog-body">
        <div class="version-grid">
          <div class="version-card local-version">
            <div class="version-label">
              <mat-icon>phone_android</mat-icon>
              Local version
            </div>
            <p class="version-desc">Your local changes that haven't been synced yet.</p>
            <p class="version-meta">Entity: {{ data.entityType }}</p>
          </div>
          <div class="version-card server-version">
            <div class="version-label">
              <mat-icon>cloud</mat-icon>
              Server version
            </div>
            <p class="version-desc">The version stored on the server (from another device or session).</p>
            <p class="version-meta">Entity: {{ data.entityType }}</p>
          </div>
        </div>

        <p class="conflict-hint">Choose how to resolve this conflict:</p>
      </div>

      <div class="dialog-actions">
        <button mat-stroked-button (click)="resolve('keep_local')">
          <mat-icon>phone_android</mat-icon>
          Keep local
        </button>
        <button mat-stroked-button (click)="resolve('keep_server')">
          <mat-icon>cloud</mat-icon>
          Keep server
        </button>
        <button mat-raised-button color="primary" (click)="resolve('save_both')">
          <mat-icon>merge</mat-icon>
          Save both
        </button>
      </div>
    </div>
  `,
  styles: [`
    .dialog-container {
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 20px;
      background: #121215;
      color: #fafafa;
      border-radius: 12px;
    }

    .dialog-header {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .conflict-icon {
      color: #ef4444;
      font-size: 24px;
    }

    .dialog-title {
      margin: 0;
      font-size: 17px;
      font-weight: 600;
      color: #fafafa;
    }

    .dialog-body {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .version-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .version-card {
      border: 1px solid #27272a;
      border-radius: 10px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .local-version {
      background: rgba(167, 139, 250, 0.05);
      border-color: rgba(167, 139, 250, 0.2);
    }

    .server-version {
      background: rgba(52, 211, 153, 0.05);
      border-color: rgba(52, 211, 153, 0.2);
    }

    .version-label {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      font-weight: 600;
      color: #fafafa;
    }

    .version-label mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }

    .version-desc {
      margin: 0;
      font-size: 12px;
      color: #a1a1aa;
      line-height: 1.4;
    }

    .version-meta {
      margin: 0;
      font-size: 11px;
      color: #71717a;
      font-style: italic;
    }

    .conflict-hint {
      margin: 0;
      font-size: 13px;
      color: #a1a1aa;
    }

    .dialog-actions {
      display: flex;
      gap: 8px;
      justify-content: flex-end;
    }
  `],
})
export class ConflictResolutionDialogComponent {
  readonly data = inject<ConflictDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<ConflictResolutionDialogComponent>);

  resolve(action: string): void {
    this.dialogRef.close(action);
  }
}
