import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { db } from '../../../data-access/local-db/db';
import { SyncEngineService } from '../../../data-access/sync-engine/sync-engine.service';
import type { SyncOperationRecord, Note, Task, Project } from '@overthinking/domain';
import type { EntityType } from '@overthinking/domain';

interface SyncItem {
  id: string;
  entityType: EntityType;
  entityId: string;
  operation: string;
  createdAt: Date;
  label: string;
  icon: string;
}

interface ConflictItem {
  id: string;
  entityType: EntityType;
  entityId: string;
  label: string;
  icon: string;
}

interface FailedItem {
  id: string;
  entityType: EntityType;
  entityId: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-sync-center',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    MatTabsModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  template: `
    <div class="sync-center-container">
      <!-- Header -->
      <div class="sync-header">
        <div class="sync-header-left">
          <mat-icon class="sync-icon">sync</mat-icon>
          <div class="sync-title-block">
            <h1 class="sync-title">Sync Center</h1>
            <p class="sync-subtitle">Last synced: {{ lastSyncedLabel() }}</p>
          </div>
        </div>
        @if (isSyncing()) {
          <mat-progress-spinner diameter="24" mode="indeterminate" />
        }
      </div>

      <!-- Summary bento grid -->
      <div class="bento-grid">
        <!-- Pending -->
        <div class="bento-card bento-wide">
          <div class="bento-content">
            <div class="bento-icon-wrap primary-bg">
              <mat-icon>cloud_upload</mat-icon>
            </div>
            <div class="bento-info">
              <p class="bento-label">Pending changes</p>
              <p class="bento-number">{{ pendingItems().length }}</p>
              <p class="bento-sublabel">items waiting to sync</p>
            </div>
          </div>
          <button
            mat-raised-button
            color="primary"
            class="sync-all-btn"
            (click)="syncAll()"
            [disabled]="pendingItems().length === 0 || isSyncing()"
          >
            Sync All
          </button>
        </div>

        <!-- Conflicts -->
        <div class="bento-card bento-half">
          <div class="bento-icon-row" [class.error-color]="conflictItems().length > 0">
            <mat-icon>sync_problem</mat-icon>
            <span class="bento-tag">Conflicts</span>
          </div>
          <p class="bento-number" [class.error-color]="conflictItems().length > 0">
            {{ conflictItems().length }}
          </p>
          @if (conflictItems().length > 0) {
            <p class="bento-sublabel error-color">need your attention</p>
          } @else {
            <p class="bento-sublabel">all resolved</p>
          }
        </div>

        <!-- Synced today -->
        <div class="bento-card bento-half">
          <div class="bento-icon-row success-color">
            <mat-icon>check_circle</mat-icon>
            <span class="bento-tag">Synced Today</span>
          </div>
          <p class="bento-number success-color">{{ syncedTodayCount() }}</p>
          <p class="bento-sublabel">items synced today</p>
        </div>
      </div>

      <!-- Tab group -->
      <mat-tab-group class="sync-tabs" animationDuration="200ms">
        <!-- Pending tab -->
        <mat-tab [label]="'Pending (' + pendingItems().length + ')'">
          <div class="tab-content">
            @if (pendingItems().length === 0) {
              <div class="empty-state">
                <mat-icon>cloud_done</mat-icon>
                <p>All caught up! Nothing pending.</p>
              </div>
            } @else {
              <p class="section-label">Ready to sync</p>
              @for (item of pendingItems(); track item.id) {
                <div class="sync-item">
                  <mat-icon class="item-icon primary-icon">{{ item.icon }}</mat-icon>
                  <div class="item-details">
                    <p class="item-label">{{ item.label }}</p>
                    <p class="item-meta">
                      <span class="op-badge op-{{ item.operation }}">{{ item.operation | uppercase }}</span>
                      · {{ item.createdAt | date:'shortTime' }}
                    </p>
                  </div>
                  <button
                    mat-icon-button
                    class="sync-now-btn"
                    matTooltip="Sync now"
                    (click)="syncItem(item)"
                  >
                    <mat-icon>sync</mat-icon>
                  </button>
                </div>
              }
            }
          </div>
        </mat-tab>

        <!-- Conflicts tab -->
        <mat-tab [label]="'Conflicts (' + conflictItems().length + ')'">
          <div class="tab-content">
            @if (conflictItems().length === 0) {
              <div class="empty-state">
                <mat-icon>check_circle</mat-icon>
                <p>No conflicts to resolve.</p>
              </div>
            } @else {
              @for (item of conflictItems(); track item.id) {
                <div class="sync-item">
                  <mat-icon class="item-icon error-icon">{{ item.icon }}</mat-icon>
                  <div class="item-details">
                    <p class="item-label">{{ item.label }}</p>
                    <p class="item-meta error-color">Conflict detected</p>
                  </div>
                  <button
                    mat-stroked-button
                    color="warn"
                    class="resolve-btn"
                    (click)="openConflictDialog(item)"
                  >
                    View conflict
                  </button>
                </div>
              }
            }
          </div>
        </mat-tab>

        <!-- Failed tab -->
        <mat-tab [label]="'Failed (' + failedItems().length + ')'">
          <div class="tab-content">
            @if (failedItems().length === 0) {
              <div class="empty-state">
                <mat-icon>check_circle</mat-icon>
                <p>No failed items.</p>
              </div>
            } @else {
              @for (item of failedItems(); track item.id) {
                <div class="sync-item">
                  <mat-icon class="item-icon error-icon">{{ item.icon }}</mat-icon>
                  <div class="item-details">
                    <p class="item-label">{{ item.label }}</p>
                    <p class="item-meta error-color">Failed to sync</p>
                  </div>
                  <button mat-icon-button matTooltip="Retry" (click)="retryItem(item)">
                    <mat-icon>refresh</mat-icon>
                  </button>
                </div>
              }
            }
          </div>
        </mat-tab>

        <!-- History tab -->
        <mat-tab label="History">
          <div class="tab-content">
            <div class="empty-state">
              <mat-icon>history</mat-icon>
              <p>Sync history coming soon</p>
            </div>
          </div>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [`
    .sync-center-container {
      max-width: 672px;
      margin: 0 auto;
      padding: 24px 16px;
      display: flex;
      flex-direction: column;
      gap: 24px;
      color: var(--ot-on-surface);
      font-family: var(--ot-font);
    }

    .sync-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .sync-header-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .sync-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
      color: var(--ot-primary);
    }

    .sync-title {
      margin: 0;
      font-size: 24px;
      font-weight: 700;
      color: var(--ot-primary);
      letter-spacing: 0;
    }

    .sync-subtitle {
      margin: 2px 0 0;
      font-size: 12px;
      color: var(--ot-on-surface-variant);
    }

    /* Bento Grid */
    .bento-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .bento-card {
      background: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 12px;
      padding: 16px;
      transition: background 0.2s;
    }

    .bento-card:hover {
      background: var(--ot-surface-container-high);
    }

    .bento-wide {
      grid-column: 1 / -1;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .bento-half {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 96px;
    }

    .bento-content {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .bento-icon-wrap {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .primary-bg {
      background: rgba(167, 139, 250, 0.1);
      color: var(--ot-primary);
    }

    .bento-info {
      display: flex;
      flex-direction: column;
    }

    .bento-label {
      margin: 0;
      font-size: 13px;
      color: var(--ot-on-surface-variant);
      font-weight: 500;
    }

    .bento-number {
      margin: 2px 0 0;
      font-size: 28px;
      font-weight: 700;
      color: var(--ot-on-surface);
      line-height: 1;
    }

    .bento-sublabel {
      margin: 2px 0 0;
      font-size: 11px;
      color: var(--ot-secondary);
    }

    .bento-icon-row {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--ot-on-surface-variant);
    }

    .bento-tag {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0;
    }

    .sync-all-btn {
      border-radius: 8px !important;
      font-size: 14px !important;
    }

    /* Colors */
    .error-color { color: var(--ot-error) !important; }
    .success-color { color: var(--ot-tertiary) !important; }
    .primary-icon { color: var(--ot-primary); }
    .error-icon { color: var(--ot-error); }

    /* Tabs */
    .sync-tabs {
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid var(--ot-outline-variant);
    }

    .tab-content {
      padding: 16px 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .section-label {
      font-size: 11px;
      font-weight: 500;
      color: var(--ot-secondary);
      text-transform: uppercase;
      letter-spacing: 0;
      margin: 0 0 8px;
    }

    .sync-item {
      background: var(--ot-surface-container-lowest);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 8px;
      padding: 12px;
      display: flex;
      align-items: center;
      gap: 12px;
      transition: background 0.15s;
    }

    .sync-item:hover {
      background: var(--ot-surface-container);
    }

    .item-icon {
      flex-shrink: 0;
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .item-details {
      flex: 1;
      min-width: 0;
    }

    .item-label {
      margin: 0;
      font-size: 14px;
      font-weight: 500;
      color: var(--ot-on-surface);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .item-meta {
      margin: 2px 0 0;
      font-size: 12px;
      color: var(--ot-secondary);
    }

    .op-badge {
      display: inline-block;
      font-size: 10px;
      font-weight: 700;
      padding: 1px 5px;
      border-radius: 4px;
    }

    .op-create { background: rgba(52, 211, 153, 0.1); color: var(--ot-tertiary); }
    .op-update { background: rgba(167, 139, 250, 0.1); color: var(--ot-primary); }
    .op-delete { background: rgba(239, 68, 68, 0.1); color: var(--ot-error); }

    .sync-now-btn {
      flex-shrink: 0;
    }

    .resolve-btn {
      flex-shrink: 0;
      font-size: 12px;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 48px 24px;
      gap: 12px;
      opacity: 0.4;
    }

    .empty-state mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
    }

    .empty-state p {
      margin: 0;
      font-size: 14px;
    }
  `],
})
export class SyncCenterComponent implements OnInit {
  private readonly syncEngine = inject(SyncEngineService);
  private readonly dialog = inject(MatDialog);

  readonly pendingItems = signal<SyncItem[]>([]);
  readonly conflictItems = signal<ConflictItem[]>([]);
  readonly failedItems = signal<FailedItem[]>([]);
  readonly syncedTodayCount = signal(0);
  readonly isSyncing = signal(false);
  readonly lastSyncedAt = signal<Date | null>(null);

  readonly lastSyncedLabel = computed(() => {
    const d = this.lastSyncedAt();
    if (!d) return 'Never';
    const diff = Math.floor((Date.now() - d.getTime()) / 60_000);
    if (diff < 1) return 'Just now';
    if (diff < 60) return `${diff} minute${diff > 1 ? 's' : ''} ago`;
    const hours = Math.floor(diff / 60);
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  });

  async ngOnInit(): Promise<void> {
    await this.loadData();
  }

  private async loadData(): Promise<void> {
    const queue = await db.syncQueue.toArray();

    const pending = queue.filter((r) => r.status === 'pending');
    this.pendingItems.set(pending.map((r) => this.toSyncItem(r)));

    const conflicts = queue.filter((r) => r.status === 'conflict');
    this.conflictItems.set(
      conflicts.map((r) => ({
        id: r.id,
        entityType: r.entityType,
        entityId: r.entityId,
        label: `${r.entityType} / ${r.entityId.slice(0, 12)}`,
        icon: this.iconForType(r.entityType),
      })),
    );

    const failed = queue.filter((r) => r.status === 'failed');
    this.failedItems.set(
      failed.map((r) => ({
        id: r.id,
        entityType: r.entityType,
        entityId: r.entityId,
        label: `${r.entityType} / ${r.entityId.slice(0, 12)}`,
        icon: this.iconForType(r.entityType),
      })),
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const allNotes = await db.notes.where('syncStatus').equals('synced').toArray();
    const syncedToday = allNotes.filter((n) => new Date(n.updatedAt) >= today);
    this.syncedTodayCount.set(syncedToday.length);

    const latestSynced = allNotes.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )[0];
    if (latestSynced) {
      this.lastSyncedAt.set(new Date(latestSynced.updatedAt));
    }
  }

  private toSyncItem(record: SyncOperationRecord): SyncItem {
    return {
      id: record.id,
      entityType: record.entityType,
      entityId: record.entityId,
      operation: record.operation,
      createdAt: new Date(record.createdAt),
      label: `${record.entityType} / ${record.entityId.slice(0, 16)}`,
      icon: this.iconForType(record.entityType),
    };
  }

  private iconForType(type: EntityType): string {
    switch (type) {
      case 'note': return 'edit_document';
      case 'task': return 'task_alt';
      case 'project': return 'folder';
      case 'canvas_session': return 'draw';
      default: return 'sync';
    }
  }

  async syncAll(): Promise<void> {
    this.isSyncing.set(true);
    try {
      await this.syncEngine.startSync();
      await this.loadData();
    } finally {
      this.isSyncing.set(false);
    }
  }

  async syncItem(item: SyncItem): Promise<void> {
    await db.syncQueue.update(item.id, { status: 'pending' });
    await this.syncAll();
  }

  async retryItem(item: FailedItem): Promise<void> {
    await db.syncQueue.update(item.id, { status: 'pending' });
    await this.syncAll();
  }

  openConflictDialog(item: ConflictItem): void {
    import('./conflict-resolution-dialog.component').then(({ ConflictResolutionDialogComponent }) => {
      this.dialog.open(ConflictResolutionDialogComponent, {
        width: '560px',
        data: item,
      }).afterClosed().subscribe(async (action: string | null) => {
        if (!action) return;
        await this.resolveConflict(item, action);
        await this.loadData();
      });
    });
  }

  private async resolveConflict(item: ConflictItem, action: string): Promise<void> {
    if (action === 'keep_local' || action === 'save_both') {
      await db.syncQueue.update(item.id, { status: 'pending' });
      await this.syncEngine.startSync();
    } else if (action === 'keep_server') {
      await db.syncQueue.delete(item.id);
    }
  }
}
