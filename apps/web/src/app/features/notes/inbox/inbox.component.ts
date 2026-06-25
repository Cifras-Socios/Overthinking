import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  ViewChild,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import type { Note } from '@overthinking/domain';
import { NotesRepository } from '../../../data-access/repositories/notes.repository';
import { AuthService } from '../../../core/auth/auth.service';
import { NoteDetailDialogComponent, type NoteDetailDialogResult } from '../note-detail-dialog/note-detail-dialog.component';

type SortOption = 'newest' | 'oldest' | 'az';
type FilterOption = 'all' | 'notes' | 'tasks' | 'audio';

@Component({
  selector: 'app-inbox',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatMenuModule,
    MatTooltipModule,
    MatDividerModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="inbox-container">
      <!-- Header -->
      <div class="page-header">
        <div class="header-top">
          <h1 class="page-title-text">Inbox
            @if (allNotes().length > 0) {
              <span class="count-badge">{{ filteredNotes().length }}</span>
            }
          </h1>
          <!-- Sort dropdown -->
          <button mat-button [matMenuTriggerFor]="sortMenu" class="sort-btn">
            <mat-icon>sort</mat-icon>
            {{ sortLabel() }}
            <mat-icon>expand_more</mat-icon>
          </button>
          <mat-menu #sortMenu="matMenu">
            <button mat-menu-item (click)="setSort('newest')">Newest first</button>
            <button mat-menu-item (click)="setSort('oldest')">Oldest first</button>
            <button mat-menu-item (click)="setSort('az')">A–Z</button>
          </mat-menu>
        </div>
        <p class="page-subtitle">Loose thoughts waiting to be organized</p>
      </div>

      <!-- Filter chips -->
      <div class="filter-chips">
        <button
          class="filter-chip"
          [class.active]="activeFilter() === 'all'"
          (click)="setFilter('all')"
        >All</button>
        <button
          class="filter-chip"
          [class.active]="activeFilter() === 'notes'"
          (click)="setFilter('notes')"
        >Notes</button>
        <button
          class="filter-chip"
          [class.active]="activeFilter() === 'tasks'"
          (click)="setFilter('tasks')"
        >Tasks</button>
        <button
          class="filter-chip"
          [class.active]="activeFilter() === 'audio'"
          (click)="setFilter('audio')"
        >Audio</button>
      </div>

      @if (loading()) {
        <div class="loading-state">
          <mat-progress-spinner diameter="48" mode="indeterminate" />
          <p>Loading notes...</p>
        </div>
      } @else if (filteredNotes().length === 0) {
        <div class="empty-state">
          <mat-icon class="empty-icon">note_add</mat-icon>
          <h3>Your inbox is empty</h3>
          <p>Capture your first thought above</p>
        </div>
      } @else {
        <div class="notes-grid">
          @for (note of filteredNotes(); track note.id) {
            <div class="note-card" (click)="openNote(note)">
              <!-- Task-type card -->
              @if (note.type === 'todo') {
                <div class="note-card-header">
                  <div class="note-meta">
                    <mat-icon class="type-icon">check_box</mat-icon>
                    <span class="type-label">Task</span>
                  </div>
                  <div class="sync-pill sync-{{ note.syncStatus }}">
                    <span class="sync-dot"></span>
                    {{ getSyncShortLabel(note.syncStatus) }}
                  </div>
                  <button mat-icon-button class="more-btn" [matMenuTriggerFor]="noteMenu" (click)="$event.stopPropagation()">
                    <mat-icon>more_horiz</mat-icon>
                  </button>
                </div>
                <div class="task-content">
                  <div class="task-check-box"></div>
                  <div>
                    <h3 class="note-title">{{ note.title || note.content.slice(0, 60) }}</h3>
                    @if (note.title && note.content) {
                      <p class="note-body">{{ getPreview(note.content) }}</p>
                    }
                  </div>
                </div>
                @if (note.reminderAt) {
                  <div class="task-due" [class.overdue]="isPast(note.reminderAt)">
                    <mat-icon>calendar_today</mat-icon>
                    <span>{{ isPast(note.reminderAt) ? 'Due today' : (note.reminderAt | date:'MMM d') }}</span>
                  </div>
                }
              }

              <!-- Audio card -->
              @else if (note.source === 'audio' && (note.localAudioPath || note.audioUrl)) {
                <div class="note-card-header">
                  <div class="note-meta">
                    <mat-icon class="type-icon">mic</mat-icon>
                    <span class="type-label">Audio</span>
                  </div>
                  @if (note.transcriptionStatus === 'pending') {
                    <div class="transcription-badge">
                      <mat-icon class="spin-icon">sync</mat-icon>
                      Awaiting transcription
                    </div>
                  } @else {
                    <div class="sync-pill sync-{{ note.syncStatus }}">
                      <span class="sync-dot"></span>
                      {{ getSyncShortLabel(note.syncStatus) }}
                    </div>
                  }
                  <button mat-icon-button class="more-btn" [matMenuTriggerFor]="noteMenu" (click)="$event.stopPropagation()">
                    <mat-icon>more_horiz</mat-icon>
                  </button>
                </div>
                <!-- Audio player widget -->
                <div class="audio-player">
                  <button mat-icon-button class="play-btn" (click)="togglePlay(note)">
                    <mat-icon>{{ isPlaying(note) ? 'pause' : 'play_arrow' }}</mat-icon>
                  </button>
                  <div class="progress-track" (click)="seekAudio($event, note)">
                    <div class="progress-fill" [style.width.%]="getProgress(note)"></div>
                  </div>
                  <span class="audio-duration">{{ getAudioDuration(note) }}</span>
                </div>
                @if (note.title) {
                  <p class="audio-title">{{ note.title }}</p>
                }
                <!-- Hidden audio element -->
                <audio
                  [id]="'audio-' + note.id"
                  [src]="note.audioUrl || note.localAudioPath"
                  (timeupdate)="onTimeUpdate($event, note)"
                  (ended)="onAudioEnded(note)"
                  style="display:none"
                ></audio>
              }

              <!-- Default note card -->
              @else {
                <div class="note-card-header">
                  <div class="note-meta">
                    <mat-icon class="type-icon">description</mat-icon>
                    <span class="type-label type-{{ note.type }}">{{ note.type }}</span>
                  </div>
                  <div class="sync-pill sync-{{ note.syncStatus }}">
                    <span class="sync-dot"></span>
                    {{ getSyncShortLabel(note.syncStatus) }}
                  </div>
                  <button mat-icon-button class="more-btn" [matMenuTriggerFor]="noteMenu" (click)="$event.stopPropagation()">
                    <mat-icon>more_horiz</mat-icon>
                  </button>
                </div>
                @if (note.title) {
                  <h3 class="note-title">{{ note.title }}</h3>
                }
                <p class="note-body">{{ getPreview(note.content) }}</p>
              }

              <!-- Footer with date -->
              <div class="note-footer-row">
                <span class="note-date">{{ note.createdAt | date:'MMM d, h:mm a' }}</span>
                @if (note.tags && note.tags.length > 0) {
                  <div class="note-tags">
                    @for (tag of note.tags.slice(0, 2); track tag) {
                      <span class="tag-pill">{{ tag }}</span>
                    }
                  </div>
                }
              </div>

              <mat-menu #noteMenu="matMenu">
                <button mat-menu-item (click)="archiveNote(note)">
                  <mat-icon>archive</mat-icon>
                  Archive
                </button>
                <button mat-menu-item (click)="deleteNote(note)" class="danger-item">
                  <mat-icon>delete</mat-icon>
                  Delete
                </button>
              </mat-menu>
            </div>
          }
        </div>
      }
    </div>

    <!-- FAB -->
    <button mat-fab class="inbox-fab" (click)="openCapture()">
      <mat-icon>add</mat-icon>
    </button>
  `,
  styles: [
    `
    .inbox-container {
      max-width: 1024px;
      margin: 0 auto;
      color: var(--ot-on-surface);
      font-family: var(--ot-font);
    }

    .page-header {
      margin-bottom: 18px;
    }

    .header-top {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 4px;
    }

    .page-title-text {
      margin: 0;
      font-size: 24px;
      font-weight: 700;
      letter-spacing: 0;
      flex: 1;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .count-badge {
      background: var(--ot-primary-container);
      color: var(--ot-on-primary-container);
      border-radius: 12px;
      padding: 2px 10px;
      font-size: 12px;
      font-weight: 600;
    }

    .sort-btn {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 13px;
      color: var(--ot-on-surface-variant);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 8px;
      background: var(--ot-surface);
    }

    .page-subtitle {
      color: var(--ot-on-surface-variant);
      margin: 0;
      font-size: 14px;
    }

    /* Filter chips */
    .filter-chips {
      display: flex;
      gap: 8px;
      margin-bottom: 24px;
      overflow-x: auto;
      padding-bottom: 4px;
    }

    .filter-chip {
      padding: 6px 16px;
      border-radius: 99px;
      font-size: 13px;
      font-weight: 500;
      border: 1px solid var(--ot-outline-variant);
      background: var(--ot-surface-container);
      color: var(--ot-on-surface-variant);
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.15s, color 0.15s;
    }

    .filter-chip.active {
      background: var(--ot-primary-container);
      color: var(--ot-on-primary-container);
      border-color: transparent;
    }

    .filter-chip:hover:not(.active) {
      background: var(--ot-surface-container-high);
    }

    .loading-state, .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 64px 16px;
      gap: 16px;
      text-align: center;
      color: var(--ot-on-surface-variant);
    }

    .empty-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      opacity: 0.3;
    }

    .empty-state h3 {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
    }

    .empty-state p {
      margin: 0;
      opacity: 0.6;
    }

    .notes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
    }

    /* Note card */
    .note-card {
      background: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 12px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: border-color 0.2s;
    }

    .note-card {
      cursor: pointer;
    }

    .note-card:hover {
      border-color: var(--ot-outline);
      background: var(--ot-surface-container-high);
    }

    .note-card-header {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .note-meta {
      display: flex;
      align-items: center;
      gap: 6px;
      flex: 1;
    }

    .type-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: var(--ot-primary);
    }

    .type-label {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0;
      color: var(--ot-primary);
    }

    /* Sync pill */
    .sync-pill {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 2px 8px;
      border-radius: 6px;
      font-size: 10px;
      border: 1px solid var(--ot-outline-variant);
      background: var(--ot-surface-container-lowest);
    }

    .sync-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
    }

    .sync-synced .sync-dot { background: var(--ot-tertiary); }
    .sync-synced { color: var(--ot-tertiary); }
    .sync-pending .sync-dot { background: #60a5fa; }
    .sync-pending { color: #60a5fa; }
    .sync-conflict .sync-dot { background: var(--ot-error); }
    .sync-conflict { color: var(--ot-error); }
    .sync-failed .sync-dot { background: var(--ot-error); }
    .sync-failed { color: var(--ot-error); }
    .sync-syncing .sync-dot { background: #fbbf24; }
    .sync-syncing { color: #fbbf24; }

    .transcription-badge {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 10px;
      color: var(--ot-on-surface-variant);
      border: 1px solid var(--ot-outline-variant);
      padding: 2px 8px;
      border-radius: 6px;
      background: var(--ot-surface-container-lowest);
    }

    .spin-icon {
      font-size: 12px;
      width: 12px;
      height: 12px;
      animation: spin 1.5s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .more-btn {
      margin-left: auto;
      width: 28px !important;
      height: 28px !important;
      line-height: 28px !important;
    }

    .more-btn mat-icon { font-size: 18px; }

    /* Task content */
    .task-content {
      display: flex;
      gap: 10px;
      align-items: flex-start;
    }

    .task-check-box {
      width: 18px;
      height: 18px;
      border-radius: 4px;
      border: 2px solid var(--ot-outline-variant);
      flex-shrink: 0;
      margin-top: 2px;
    }

    .task-due {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      color: var(--ot-on-surface-variant);
    }

    .task-due mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .task-due.overdue { color: var(--ot-error); }
    .task-due.overdue mat-icon { color: var(--ot-error); }

    /* Audio player */
    .audio-player {
      display: flex;
      align-items: center;
      gap: 10px;
      background: var(--ot-surface-container-lowest);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 8px;
      padding: 8px 12px;
    }

    .play-btn {
      width: 32px !important;
      height: 32px !important;
      line-height: 32px !important;
      background: rgba(167, 139, 250, 0.18) !important;
      color: var(--ot-primary) !important;
      flex-shrink: 0;
    }

    .play-btn mat-icon { font-size: 18px; }

    .progress-track {
      flex: 1;
      height: 4px;
      background: var(--ot-surface-container-highest);
      border-radius: 2px;
      cursor: pointer;
      position: relative;
    }

    .progress-fill {
      height: 100%;
      background: var(--ot-primary);
      border-radius: 2px;
      transition: width 0.1s;
    }

    .audio-duration {
      font-size: 11px;
      font-family: monospace;
      color: var(--ot-on-surface-variant);
      white-space: nowrap;
    }

    .audio-title {
      font-size: 13px;
      font-style: italic;
      opacity: 0.7;
      margin: 0;
    }

    /* Note content */
    .note-title {
      font-size: 16px;
      font-weight: 600;
      margin: 0;
      line-height: 1.3;
    }

    .note-body {
      font-size: 13px;
      line-height: 1.5;
      color: var(--ot-on-surface-variant);
      margin: 0;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .note-footer-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-top: auto;
    }

    .note-date {
      font-size: 11px;
      color: var(--ot-secondary);
    }

    .note-tags {
      display: flex;
      gap: 4px;
    }

    .tag-pill {
      font-size: 10px;
      padding: 2px 8px;
      border-radius: 10px;
      background: rgba(124, 58, 237, 0.2);
      color: var(--ot-primary);
    }

    .danger-item { color: var(--ot-error); }

    /* FAB */
    .inbox-fab {
      position: fixed;
      bottom: 88px;
      right: 24px;
      z-index: 100;
      --mdc-fab-container-color: var(--ot-primary);
      --mat-fab-foreground-color: var(--ot-on-primary);
    }
  `,
  ],
})
export class InboxComponent implements OnInit {
  private readonly notesRepo = inject(NotesRepository);
  private readonly authService = inject(AuthService);
  readonly _dialog = inject(MatDialog);

  readonly allNotes = signal<Note[]>([]);
  readonly loading = signal(true);
  readonly activeFilter = signal<FilterOption>('all');
  readonly activeSort = signal<SortOption>('newest');

  // Audio playback state
  private audioProgressMap = new Map<string, number>();
  private playingNoteId: string | null = null;

  readonly sortLabel = computed(() => {
    const map: Record<SortOption, string> = {
      newest: 'Newest first',
      oldest: 'Oldest first',
      az: 'A–Z',
    };
    return map[this.activeSort()];
  });

  readonly filteredNotes = computed(() => {
    const filter = this.activeFilter();
    const sort = this.activeSort();
    let notes = this.allNotes();

    // Filter
    if (filter === 'notes') {
      notes = notes.filter((n) => n.source === 'text' || n.source === 'canvas');
    } else if (filter === 'tasks') {
      notes = notes.filter((n) => n.type === 'todo');
    } else if (filter === 'audio') {
      notes = notes.filter((n) => n.source === 'audio');
    }

    // Sort
    const sorted = [...notes];
    if (sort === 'newest') {
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sort === 'oldest') {
      sorted.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    } else if (sort === 'az') {
      sorted.sort((a, b) => (a.title ?? a.content).localeCompare(b.title ?? b.content));
    }
    return sorted;
  });

  ngOnInit(): void {
    this.loadNotes();
  }

  async loadNotes(): Promise<void> {
    this.loading.set(true);
    const userId = this.authService.currentUser()?.id ?? 'local';
    const all = await this.notesRepo.getByStatus(userId, 'loose');
    this.allNotes.set(all);
    this.loading.set(false);
  }

  setFilter(filter: FilterOption): void {
    this.activeFilter.set(filter);
  }

  setSort(sort: SortOption): void {
    this.activeSort.set(sort);
  }

  getPreview(content: string): string {
    return content.length > 180 ? content.slice(0, 180) + '...' : content;
  }

  getSyncShortLabel(status: string): string {
    const map: Record<string, string> = {
      synced: 'Synced',
      pending: 'Saved locally',
      syncing: 'Syncing...',
      conflict: 'Conflict',
      failed: 'Sync failed',
    };
    return map[status] ?? status;
  }

  isPast(date: Date | string | undefined): boolean {
    if (!date) return false;
    return new Date(date).getTime() < Date.now();
  }

  // Audio playback
  isPlaying(note: Note): boolean {
    return this.playingNoteId === note.id;
  }

  getProgress(note: Note): number {
    return this.audioProgressMap.get(note.id) ?? 0;
  }

  getAudioDuration(note: Note): string {
    const el = document.getElementById(`audio-${note.id}`) as HTMLAudioElement | null;
    if (!el || isNaN(el.duration)) return '0:00';
    const d = Math.floor(el.duration);
    return `${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')}`;
  }

  togglePlay(note: Note): void {
    const el = document.getElementById(`audio-${note.id}`) as HTMLAudioElement | null;
    if (!el) return;

    if (this.playingNoteId === note.id) {
      el.pause();
      this.playingNoteId = null;
    } else {
      // Pause any currently playing audio
      if (this.playingNoteId) {
        const prev = document.getElementById(`audio-${this.playingNoteId}`) as HTMLAudioElement | null;
        prev?.pause();
      }
      this.playingNoteId = note.id;
      el.play();
    }
  }

  seekAudio(event: MouseEvent, note: Note): void {
    const el = document.getElementById(`audio-${note.id}`) as HTMLAudioElement | null;
    if (!el || isNaN(el.duration)) return;
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    el.currentTime = ratio * el.duration;
  }

  onTimeUpdate(event: Event, note: Note): void {
    const el = event.target as HTMLAudioElement;
    if (el.duration) {
      const pct = (el.currentTime / el.duration) * 100;
      this.audioProgressMap.set(note.id, pct);
      // Force change detection
      this.allNotes.update((n) => [...n]);
    }
  }

  onAudioEnded(note: Note): void {
    this.playingNoteId = null;
    this.audioProgressMap.set(note.id, 0);
  }

  openNote(note: Note): void {
    const isMobile = window.innerWidth < 600;
    const ref = this._dialog.open(NoteDetailDialogComponent, {
      data: { note },
      panelClass: isMobile ? ['note-detail-panel', 'note-detail-mobile'] : 'note-detail-panel',
      width: isMobile ? '100vw' : '560px',
      maxWidth: '100vw',
      position: isMobile ? { bottom: '0', left: '0' } : undefined,
    });

    ref.afterClosed().subscribe((result: NoteDetailDialogResult | undefined) => {
      if (result?.action === 'assigned' || result?.action === 'archived') {
        this.allNotes.update(notes => notes.filter(n => n.id !== result.noteId));
      }
    });
  }

  openCapture(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async archiveNote(note: Note): Promise<void> {
    await this.notesRepo.update(note.id, { status: 'archived' });
    this.allNotes.update((notes) => notes.filter((n) => n.id !== note.id));
  }

  async deleteNote(note: Note): Promise<void> {
    await this.notesRepo.delete(note.id);
    this.allNotes.update((notes) => notes.filter((n) => n.id !== note.id));
  }
}
