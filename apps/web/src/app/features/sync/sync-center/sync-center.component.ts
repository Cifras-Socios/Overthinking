import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
  computed,
} from '@angular/core';
import { DatePipe, UpperCasePipe } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { db } from '../../../data-access/local-db/db';
import { SyncEngineService } from '../../../data-access/sync-engine/sync-engine.service';
import type { SyncOperationRecord } from '@overthinking/domain';
import type { EntityType } from '@overthinking/domain';

type TabId = 'pending' | 'conflicts' | 'failed' | 'history';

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
  imports: [DatePipe, UpperCasePipe],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <div class="page-title" style="display:flex;align-items:center;gap:8px">
            <span class="material-symbols-outlined" style="font-size:22px;color:var(--accent)">sync</span>
            Sync Center
          </div>
          <div class="page-subtitle">Last synced: {{ lastSyncedLabel() }}</div>
        </div>
        @if (isSyncing()) {
          <span class="material-symbols-outlined" style="animation:spin 0.8s linear infinite;color:var(--accent)">sync</span>
        }
      </div>

      <!-- Bento stats -->
      <div class="bento-grid">
        <div class="bento-card bento-wide">
          <div class="bento-content">
            <div class="bento-icon-wrap">
              <span class="material-symbols-outlined" style="font-size:20px;color:var(--accent)">cloud_upload</span>
            </div>
            <div class="bento-info">
              <div class="bento-label">Pending changes</div>
              <div class="bento-number">{{ pendingItems().length }}</div>
              <div class="bento-sublabel">items waiting to sync</div>
            </div>
          </div>
          <button class="btn btn-primary btn-sm" (click)="syncAll()" [disabled]="pendingItems().length === 0 || isSyncing()">
            <span class="material-symbols-outlined" style="font-size:14px">sync</span>
            Sync All
          </button>
        </div>

        <div class="bento-card bento-half">
          <div class="bento-icon-row" [style.color]="conflictItems().length > 0 ? 'var(--red)' : 'var(--text-3)'">
            <span class="material-symbols-outlined" style="font-size:16px">sync_problem</span>
            <span class="bento-tag">Conflicts</span>
          </div>
          <div class="bento-number" [style.color]="conflictItems().length > 0 ? 'var(--red)' : 'var(--text)'">{{ conflictItems().length }}</div>
          <div class="bento-sublabel" [style.color]="conflictItems().length > 0 ? 'var(--red)' : 'var(--text-3)'">
            {{ conflictItems().length > 0 ? 'need your attention' : 'all resolved' }}
          </div>
        </div>

        <div class="bento-card bento-half">
          <div class="bento-icon-row" style="color:var(--green)">
            <span class="material-symbols-outlined" style="font-size:16px">check_circle</span>
            <span class="bento-tag">Synced Today</span>
          </div>
          <div class="bento-number" style="color:var(--green)">{{ syncedTodayCount() }}</div>
          <div class="bento-sublabel">items synced today</div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="tabs" style="margin-bottom:0">
        <button class="tab-btn" [class.active]="activeTab() === 'pending'"   (click)="activeTab.set('pending')">
          Pending <span class="tab-count">{{ pendingItems().length }}</span>
        </button>
        <button class="tab-btn" [class.active]="activeTab() === 'conflicts'" (click)="activeTab.set('conflicts')">
          Conflicts <span class="tab-count" [style.color]="conflictItems().length > 0 ? 'var(--red)' : ''">{{ conflictItems().length }}</span>
        </button>
        <button class="tab-btn" [class.active]="activeTab() === 'failed'"    (click)="activeTab.set('failed')">
          Failed <span class="tab-count">{{ failedItems().length }}</span>
        </button>
        <button class="tab-btn" [class.active]="activeTab() === 'history'"   (click)="activeTab.set('history')">History</button>
      </div>

      <div class="tab-body card">
        @switch (activeTab()) {
          @case ('pending') {
            @if (pendingItems().length === 0) {
              <div class="empty-state">
                <span class="material-symbols-outlined empty-icon">cloud_done</span>
                <div class="empty-title">All caught up!</div>
                <div class="empty-text">Nothing pending.</div>
              </div>
            } @else {
              <div class="sync-list">
                @for (item of pendingItems(); track item.id) {
                  <div class="sync-item">
                    <span class="material-symbols-outlined sync-item-icon" style="color:var(--accent)">{{ item.icon }}</span>
                    <div class="sync-item-details">
                      <div class="sync-item-label">{{ item.label }}</div>
                      <div class="sync-item-meta">
                        <span class="op-badge op-{{ item.operation }}">{{ item.operation | uppercase }}</span>
                        · {{ item.createdAt | date:'shortTime' }}
                      </div>
                    </div>
                    <button class="btn btn-ghost btn-icon btn-sm" (click)="syncItem(item)" title="Sync now">
                      <span class="material-symbols-outlined" style="font-size:16px">sync</span>
                    </button>
                  </div>
                }
              </div>
            }
          }
          @case ('conflicts') {
            @if (conflictItems().length === 0) {
              <div class="empty-state">
                <span class="material-symbols-outlined empty-icon">check_circle</span>
                <div class="empty-title">No conflicts</div>
                <div class="empty-text">All resolved.</div>
              </div>
            } @else {
              <div class="sync-list">
                @for (item of conflictItems(); track item.id) {
                  <div class="sync-item">
                    <span class="material-symbols-outlined sync-item-icon" style="color:var(--red)">{{ item.icon }}</span>
                    <div class="sync-item-details">
                      <div class="sync-item-label">{{ item.label }}</div>
                      <div class="sync-item-meta" style="color:var(--red)">Conflict detected</div>
                    </div>
                    <button class="btn btn-danger btn-sm" (click)="openConflictDialog(item)">View conflict</button>
                  </div>
                }
              </div>
            }
          }
          @case ('failed') {
            @if (failedItems().length === 0) {
              <div class="empty-state">
                <span class="material-symbols-outlined empty-icon">check_circle</span>
                <div class="empty-title">No failed items</div>
                <div class="empty-text">Everything looks good.</div>
              </div>
            } @else {
              <div class="sync-list">
                @for (item of failedItems(); track item.id) {
                  <div class="sync-item">
                    <span class="material-symbols-outlined sync-item-icon" style="color:var(--red)">{{ item.icon }}</span>
                    <div class="sync-item-details">
                      <div class="sync-item-label">{{ item.label }}</div>
                      <div class="sync-item-meta" style="color:var(--red)">Failed to sync</div>
                    </div>
                    <button class="btn btn-ghost btn-icon btn-sm" (click)="retryItem(item)" title="Retry">
                      <span class="material-symbols-outlined" style="font-size:16px">refresh</span>
                    </button>
                  </div>
                }
              </div>
            }
          }
          @case ('history') {
            <div class="empty-state">
              <span class="material-symbols-outlined empty-icon">history</span>
              <div class="empty-title">Sync history</div>
              <div class="empty-text">Coming soon</div>
            </div>
          }
        }
      </div>
    </div>
  `,
  styles: [`
    .bento-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 20px;
    }

    .bento-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--r-md);
      padding: 14px 16px;
      transition: background var(--t);

      &:hover { background: var(--surface-2); }
    }

    .bento-wide {
      grid-column: 1 / -1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .bento-half {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 88px;
    }

    .bento-content {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .bento-icon-wrap {
      width: 36px;
      height: 36px;
      border-radius: var(--r-sm);
      background: color-mix(in oklch, var(--accent) 10%, transparent);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .bento-info { display: flex; flex-direction: column; gap: 2px; }
    .bento-label { font-size: 12.5px; color: var(--text-3); font-weight: 500; }
    .bento-number { font-size: 26px; font-weight: 700; line-height: 1; color: var(--text); }
    .bento-sublabel { font-size: 11.5px; color: var(--text-3); }
    .bento-icon-row { display: flex; align-items: center; gap: 6px; }
    .bento-tag { font-size: 11px; font-weight: 600; text-transform: uppercase; }

    .tab-body {
      border-radius: 0 0 var(--r-md) var(--r-md);
      border-top: none;
      min-height: 120px;
    }

    .tabs {
      border-radius: var(--r-md) var(--r-md) 0 0;
      border-bottom: none;
    }

    .sync-list {
      display: flex;
      flex-direction: column;
      padding: 8px 0;
    }

    .sync-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 14px;
      transition: background var(--t);

      &:hover { background: var(--surface-2); }
    }

    .sync-item-icon { font-size: 18px; flex-shrink: 0; }

    .sync-item-details { flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0; }

    .sync-item-label {
      font-size: 13.5px;
      font-weight: 500;
      color: var(--text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .sync-item-meta { font-size: 11.5px; color: var(--text-3); }

    .op-badge {
      display: inline-block;
      font-size: 10px;
      font-weight: 700;
      padding: 1px 5px;
      border-radius: var(--r-xs);
    }

    .op-CREATE, .op-create { background: color-mix(in oklch, var(--green) 12%, transparent); color: var(--green); }
    .op-UPDATE, .op-update { background: color-mix(in oklch, var(--accent) 12%, transparent); color: var(--accent); }
    .op-DELETE, .op-delete { background: color-mix(in oklch, var(--red) 12%, transparent); color: var(--red); }

    .tab-count {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 18px;
      height: 18px;
      padding: 0 5px;
      background: var(--surface-3);
      border-radius: 999px;
      font-size: 10px;
      font-weight: 600;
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
  readonly activeTab = signal<TabId>('pending');

  readonly lastSyncedLabel = computed(() => {
    const d = this.lastSyncedAt();
    if (!d) return 'Never';
    const diff = Math.floor((Date.now() - d.getTime()) / 60_000);
    if (diff < 1) return 'Just now';
    if (diff < 60) return `${diff}m ago`;
    const hours = Math.floor(diff / 60);
    return `${hours}h ago`;
  });

  async ngOnInit(): Promise<void> { await this.loadData(); }

  private async loadData(): Promise<void> {
    const queue = await db.syncQueue.toArray();

    this.pendingItems.set(queue.filter(r => r.status === 'pending').map(r => this.toSyncItem(r)));
    this.conflictItems.set(queue.filter(r => r.status === 'conflict').map(r => ({
      id: r.id, entityType: r.entityType, entityId: r.entityId,
      label: `${r.entityType} / ${r.entityId.slice(0, 12)}`,
      icon: this.iconForType(r.entityType),
    })));
    this.failedItems.set(queue.filter(r => r.status === 'failed').map(r => ({
      id: r.id, entityType: r.entityType, entityId: r.entityId,
      label: `${r.entityType} / ${r.entityId.slice(0, 12)}`,
      icon: this.iconForType(r.entityType),
    })));

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const allNotes = await db.notes.where('syncStatus').equals('synced').toArray();
    this.syncedTodayCount.set(allNotes.filter(n => new Date(n.updatedAt) >= today).length);
    const latest = allNotes.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0];
    if (latest) this.lastSyncedAt.set(new Date(latest.updatedAt));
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
    const map: Record<string, string> = { note: 'edit_document', task: 'task_alt', project: 'folder', canvas_session: 'draw' };
    return map[type] ?? 'sync';
  }

  async syncAll(): Promise<void> {
    this.isSyncing.set(true);
    try { await this.syncEngine.startSync(); await this.loadData(); }
    finally { this.isSyncing.set(false); }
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
      this.dialog.open(ConflictResolutionDialogComponent, { width: '560px', data: item })
        .afterClosed().subscribe(async (action: string | null) => {
          if (!action) return;
          if (action === 'keep_local' || action === 'save_both') {
            await db.syncQueue.update(item.id, { status: 'pending' });
            await this.syncEngine.startSync();
          } else if (action === 'keep_server') {
            await db.syncQueue.delete(item.id);
          }
          await this.loadData();
        });
    });
  }
}
