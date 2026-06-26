import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import type { CanvasSession } from '@overthinking/domain';
import { db } from '../../../data-access/local-db/db';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-canvas-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <div class="page-title">Canvas</div>
          <div class="page-subtitle">{{ sessions().length }} sessions</div>
        </div>
        <div class="page-actions">
          <button class="btn btn-primary" (click)="createSession()">
            <span class="material-symbols-outlined" style="font-size:16px">add</span>
            New Canvas
          </button>
        </div>
      </div>

      @if (loading()) {
        <div class="empty-state">
          <span class="material-symbols-outlined empty-icon" style="animation:spin 0.7s linear infinite">progress_activity</span>
        </div>
      } @else if (sessions().length === 0) {
        <div class="empty-state">
          <span class="material-symbols-outlined empty-icon">draw</span>
          <div class="empty-title">No canvas sessions</div>
          <div class="empty-text">Start drawing by creating a new canvas</div>
          <button class="btn btn-primary" style="margin-top:12px" (click)="createSession()">
            <span class="material-symbols-outlined" style="font-size:16px">add</span>
            Create Canvas
          </button>
        </div>
      } @else {
        <div class="canvas-grid">
          @for (session of sessions(); track session.id) {
            <div class="canvas-card card card-hover" (click)="openSession(session)">
              <div class="canvas-thumb">
                <span class="material-symbols-outlined" style="font-size:32px;opacity:0.18;color:var(--text-2)">draw</span>
              </div>
              <div class="canvas-info">
                <span class="canvas-name">{{ session.name }}</span>
                @if (session.description) {
                  <span class="canvas-desc">{{ session.description }}</span>
                }
                <span class="canvas-date">{{ session.updatedAt | date:'MMM d, yyyy' }}</span>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .canvas-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 14px;
    }

    .canvas-card {
      overflow: hidden;
      padding: 0;
    }

    .canvas-thumb {
      height: 130px;
      background: var(--surface-3);
      background-image: radial-gradient(circle, var(--border) 1px, transparent 1px);
      background-size: 20px 20px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .canvas-info {
      padding: 11px 13px;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .canvas-name {
      font-size: 13.5px;
      font-weight: 600;
      color: var(--text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .canvas-desc {
      font-size: 12px;
      color: var(--text-3);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .canvas-date {
      font-size: 11.5px;
      color: var(--text-3);
      margin-top: 2px;
    }
  `],
})
export class CanvasListComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  readonly sessions = signal<CanvasSession[]>([]);
  readonly loading = signal(true);

  async ngOnInit(): Promise<void> {
    const userId = this.authService.currentUser()?.id ?? 'local';
    const sessions = await db.canvasSessions.where('userId').equals(userId).toArray();
    this.sessions.set(sessions.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()));
    this.loading.set(false);
  }

  async createSession(): Promise<void> {
    const userId = this.authService.currentUser()?.id ?? 'local';
    const now = new Date();
    const session: CanvasSession = {
      id: `canvas_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      userId,
      name: `Canvas ${now.toLocaleDateString()}`,
      data: { width: 1920, height: 1080, background: '#ffffff', elements: [] },
      visibility: 'private',
      version: 1,
      lastSyncedVersion: 0,
      syncStatus: 'pending',
      createdAt: now,
      updatedAt: now,
    };
    await db.canvasSessions.add(session);
    this.router.navigate(['/app/canvas', session.id]);
  }

  openSession(session: CanvasSession): void {
    this.router.navigate(['/app/canvas', session.id]);
  }
}
