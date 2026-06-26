import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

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
  imports: [],
  template: `
    <div class="dialog-wrap">
      <div class="dialog-head">
        <div style="display:flex;align-items:center;gap:10px">
          <span class="material-symbols-outlined" style="font-size:22px;color:var(--red)">sync_problem</span>
          <span class="dialog-title">Sync Conflict</span>
        </div>
        <button class="btn btn-ghost btn-icon btn-sm" (click)="dialogRef.close(null)">
          <span class="material-symbols-outlined" style="font-size:18px">close</span>
        </button>
      </div>

      <div class="dialog-body">
        <div class="conflict-label">{{ data.label }}</div>

        <div class="version-grid">
          <div class="version-card local-card">
            <div class="version-head">
              <span class="material-symbols-outlined" style="font-size:16px;color:var(--accent)">phone_android</span>
              <span class="version-name">Local version</span>
            </div>
            <p class="version-desc">Your local changes that haven't been synced yet.</p>
            <span class="badge badge-neutral" style="font-size:10px">{{ data.entityType }}</span>
          </div>
          <div class="version-card server-card">
            <div class="version-head">
              <span class="material-symbols-outlined" style="font-size:16px;color:var(--green)">cloud</span>
              <span class="version-name">Server version</span>
            </div>
            <p class="version-desc">The version stored on the server from another device or session.</p>
            <span class="badge badge-neutral" style="font-size:10px">{{ data.entityType }}</span>
          </div>
        </div>

        <p class="conflict-hint">Choose how to resolve this conflict:</p>
      </div>

      <div class="dialog-footer">
        <button class="btn btn-secondary btn-sm" (click)="resolve('keep_local')">
          <span class="material-symbols-outlined" style="font-size:14px">phone_android</span>
          Keep local
        </button>
        <button class="btn btn-secondary btn-sm" (click)="resolve('keep_server')">
          <span class="material-symbols-outlined" style="font-size:14px">cloud</span>
          Keep server
        </button>
        <button class="btn btn-primary btn-sm" (click)="resolve('save_both')">
          <span class="material-symbols-outlined" style="font-size:14px">merge</span>
          Save both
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
      min-width: 440px;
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
      gap: 16px;
    }

    .conflict-label {
      font-size: 13px;
      color: var(--text-3);
      font-family: monospace;
    }

    .version-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .version-card {
      border: 1px solid var(--border);
      border-radius: var(--r-sm);
      padding: 13px;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .local-card  { border-color: color-mix(in oklch, var(--accent) 25%, var(--border)); background: color-mix(in oklch, var(--accent) 4%, transparent); }
    .server-card { border-color: color-mix(in oklch, var(--green) 25%, var(--border)); background: color-mix(in oklch, var(--green) 4%, transparent); }

    .version-head {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .version-name {
      font-size: 13px;
      font-weight: 600;
      color: var(--text);
    }

    .version-desc {
      font-size: 12px;
      color: var(--text-3);
      line-height: 1.4;
      margin: 0;
    }

    .conflict-hint {
      font-size: 13px;
      color: var(--text-3);
      margin: 0;
    }

    .dialog-footer {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      padding: 12px 20px;
      border-top: 1px solid var(--border);
    }
  `],
})
export class ConflictResolutionDialogComponent {
  readonly data = inject<ConflictDialogData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<ConflictResolutionDialogComponent>);

  resolve(action: string): void {
    this.dialogRef.close(action);
  }
}
