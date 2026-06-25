import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import type { CanvasSession } from '@overthinking/domain';
import { db } from '../../../data-access/local-db/db';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-canvas-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="canvas-list-container">
      <div class="page-header">
        <div class="page-title">
          <mat-icon>draw</mat-icon>
          <h1>Canvas</h1>
        </div>
        <button mat-raised-button color="primary" (click)="createSession()">
          <mat-icon>add</mat-icon>
          New Canvas
        </button>
      </div>

      @if (loading()) {
        <div class="loading-state">
          <mat-progress-spinner diameter="48" mode="indeterminate" />
        </div>
      } @else if (sessions().length === 0) {
        <div class="empty-state">
          <mat-icon class="empty-icon">draw</mat-icon>
          <h3>No canvas sessions</h3>
          <p>Start drawing by creating a new canvas</p>
          <button mat-raised-button color="primary" (click)="createSession()">
            <mat-icon>add</mat-icon>
            Create Canvas
          </button>
        </div>
      } @else {
        <div class="sessions-grid">
          @for (session of sessions(); track session.id) {
            <mat-card
              appearance="outlined"
              class="session-card"
              (click)="openSession(session)"
              style="cursor: pointer;"
            >
              <div class="session-thumbnail">
                <mat-icon>draw</mat-icon>
              </div>
              <mat-card-content>
                <h3 class="session-name">{{ session.name }}</h3>
                @if (session.description) {
                  <p class="session-desc">{{ session.description }}</p>
                }
                <p class="session-date">Updated {{ session.updatedAt | date:'MMM d, yyyy' }}</p>
              </mat-card-content>
            </mat-card>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
    .canvas-list-container {
      max-width: 1024px;
      margin: 0 auto;
      color: var(--ot-on-surface);
      font-family: var(--ot-font);
    }

    .page-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 32px;
    }

    .page-title {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .page-title h1 { margin: 0; font-size: 24px; font-weight: 700; }
    .page-title mat-icon { font-size: 28px; width: 28px; height: 28px; color: var(--ot-primary); }

    .loading-state, .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 64px;
      gap: 16px;
      text-align: center;
      color: var(--ot-on-surface-variant);
    }

    .empty-icon { font-size: 64px; width: 64px; height: 64px; opacity: 0.3; }

    .sessions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 16px;
    }

    .session-card {
      border-radius: 8px !important;
      overflow: hidden;
      background: var(--ot-surface-container) !important;
      border-color: var(--ot-outline-variant) !important;
      transition: transform 0.2s, box-shadow 0.2s, background 0.2s;
    }

    .session-card:hover {
      transform: translateY(-3px);
      background: var(--ot-surface-container-high) !important;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3) !important;
    }

    .session-thumbnail {
      height: 140px;
      background-color: #050507;
      background-image: radial-gradient(circle, var(--ot-outline-variant) 1px, transparent 1px);
      background-size: 22px 22px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .session-thumbnail mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      opacity: 0.2;
    }

    mat-card-content { padding: 12px 16px 16px !important; }
    .session-name { margin: 0 0 4px; font-size: 15px; font-weight: 600; }
    .session-desc { margin: 0 0 4px; font-size: 12px; color: var(--ot-on-surface-variant); }
    .session-date { margin: 0; font-size: 11px; color: var(--ot-secondary); }
  `,
  ],
})
export class CanvasListComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  readonly sessions = signal<CanvasSession[]>([]);
  readonly loading = signal(true);

  async ngOnInit(): Promise<void> {
    const userId = this.authService.currentUser()?.id ?? 'local';
    const sessions = await db.canvasSessions
      .where('userId')
      .equals(userId)
      .toArray();
    this.sessions.set(
      sessions.sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      ),
    );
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
