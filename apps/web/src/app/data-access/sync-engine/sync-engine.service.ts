import { Injectable, OnDestroy, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, fromEvent, merge, Subscription, interval } from 'rxjs';
import { startWith, distinctUntilChanged } from 'rxjs/operators';
import { db } from '../local-db/db';
import { environment } from '../../../environments/environment';

export type SyncStatusType = 'idle' | 'syncing' | 'error';

@Injectable({ providedIn: 'root' })
export class SyncEngineService implements OnDestroy {
  private readonly http = inject(HttpClient);

  readonly onlineStatus$ = new BehaviorSubject<boolean>(navigator.onLine);
  readonly syncStatus$ = new BehaviorSubject<SyncStatusType>('idle');

  private readonly subscriptions = new Subscription();

  constructor() {
    this.watchConnectivity();
  }

  watchConnectivity(): void {
    const online$ = fromEvent(window, 'online');
    const offline$ = fromEvent(window, 'offline');

    const connectivity$ = merge(online$, offline$).pipe(
      startWith(null),
      distinctUntilChanged(),
    );

    this.subscriptions.add(
      connectivity$.subscribe(() => {
        const isOnline = navigator.onLine;
        this.onlineStatus$.next(isOnline);
        if (isOnline) {
          this.startSync();
        }
      }),
    );

    // Auto-sync every 30 seconds when online
    this.subscriptions.add(
      interval(30_000).subscribe(() => {
        if (navigator.onLine) {
          this.startSync();
        }
      }),
    );
  }

  async startSync(): Promise<void> {
    if (this.syncStatus$.value === 'syncing') return;

    try {
      const pendingItems = await db.syncQueue
        .where('status')
        .equals('pending')
        .toArray();

      if (pendingItems.length === 0) return;

      this.syncStatus$.next('syncing');

      const operations = pendingItems.map((item) => ({
        id: item.id,
        entityType: item.entityType,
        entityId: item.entityId,
        operation: item.operation,
        payload: item.payload,
      }));

      await new Promise<void>((resolve, reject) => {
        this.http
          .post(`${environment.apiUrl}/api/sync/batch`, { operations })
          .subscribe({
            next: async () => {
              const ids = pendingItems.map((i) => i.id);
              await db.syncQueue.bulkDelete(ids);

              // Update sync status of entities
              for (const item of pendingItems) {
                if (item.entityType === 'note') {
                  await db.notes.update(item.entityId, { syncStatus: 'synced' });
                } else if (item.entityType === 'task') {
                  await db.tasks.update(item.entityId, { syncStatus: 'synced' });
                } else if (item.entityType === 'project') {
                  await db.projects.update(item.entityId, { syncStatus: 'synced' });
                } else if (item.entityType === 'canvas_session') {
                  await db.canvasSessions.update(item.entityId, { syncStatus: 'synced' });
                }
              }

              this.syncStatus$.next('idle');
              resolve();
            },
            error: (err) => {
              console.warn('[SyncEngine] Sync failed:', err);
              this.syncStatus$.next('error');
              reject(err);
            },
          });
      });
    } catch {
      this.syncStatus$.next('error');
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
