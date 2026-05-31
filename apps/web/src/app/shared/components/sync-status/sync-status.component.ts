import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SyncEngineService } from '../../../data-access/sync-engine/sync-engine.service';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-sync-status',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatIconModule, MatTooltipModule, MatProgressSpinnerModule],
  template: `
    <div class="sync-status" [matTooltip]="tooltip()">
      @if (!isOnline()) {
        <mat-icon class="status-icon offline">cloud_off</mat-icon>
      } @else if (syncStatus() === 'syncing') {
        <mat-progress-spinner diameter="20" mode="indeterminate" class="syncing-spinner" />
      } @else if (syncStatus() === 'error') {
        <mat-icon class="status-icon error">cloud_off</mat-icon>
      } @else {
        <mat-icon class="status-icon synced">cloud_done</mat-icon>
      }
    </div>
  `,
  styles: [
    `
    .sync-status {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
    }

    .status-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .status-icon.synced { color: #4caf50; }
    .status-icon.offline { color: rgba(255,255,255,0.4); }
    .status-icon.error { color: #f44336; }

    .syncing-spinner {
      --mdc-circular-progress-active-indicator-color: white;
    }
  `,
  ],
})
export class SyncStatusComponent {
  private readonly syncEngine = inject(SyncEngineService);

  readonly isOnline = toSignal(this.syncEngine.onlineStatus$, { initialValue: navigator.onLine });
  readonly syncStatus = toSignal(this.syncEngine.syncStatus$, { initialValue: 'idle' as const });

  tooltip(): string {
    if (!this.isOnline()) return 'Offline — changes saved locally';
    if (this.syncStatus() === 'syncing') return 'Syncing...';
    if (this.syncStatus() === 'error') return 'Sync error';
    return 'All changes synced';
  }
}
