import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SyncEngineService } from '../../../data-access/sync-engine/sync-engine.service';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-sync-status',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  template: `
    <div class="sync-badge" [class]="badgeClass()" [title]="tooltip()">
      <span class="dot"></span>
      {{ label() }}
    </div>
  `,
})
export class SyncStatusComponent {
  private readonly syncEngine = inject(SyncEngineService);

  readonly isOnline = toSignal(this.syncEngine.onlineStatus$, { initialValue: navigator.onLine });
  readonly syncStatus = toSignal(this.syncEngine.syncStatus$, { initialValue: 'idle' as const });

  readonly badgeClass = computed(() => {
    if (!this.isOnline()) return 'sync-badge offline';
    if (this.syncStatus() === 'syncing') return 'sync-badge syncing';
    if (this.syncStatus() === 'error') return 'sync-badge conflict';
    return 'sync-badge synced';
  });

  readonly label = computed(() => {
    if (!this.isOnline()) return 'Offline';
    if (this.syncStatus() === 'syncing') return 'Syncing…';
    if (this.syncStatus() === 'error') return 'Sync error';
    return 'Synced';
  });

  tooltip(): string {
    if (!this.isOnline()) return 'Offline — changes saved locally';
    if (this.syncStatus() === 'syncing') return 'Syncing changes…';
    if (this.syncStatus() === 'error') return 'Sync failed — will retry';
    return 'All changes synced';
  }
}
