import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  OnInit,
  inject,
  signal,
  computed,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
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
  imports: [DatePipe],
  template: `
    <div class="page">
      <!-- Header -->
      <div class="page-header" style="position:relative">
        <div>
          <div class="page-title">
            Inbox
            @if (allNotes().length > 0) {
              <span class="badge badge-neutral" style="font-size:11px;margin-left:6px">{{ filteredNotes().length }}</span>
            }
          </div>
          <div class="page-subtitle">Loose thoughts waiting to be organized</div>
        </div>
        <div class="page-actions">
          <!-- Sort dropdown -->
          <div class="dropdown-wrap" (click)="$event.stopPropagation()">
            <button class="btn btn-ghost btn-sm sort-trigger" (click)="showSortMenu.update(v => !v)">
              <span class="material-symbols-outlined" style="font-size:16px">sort</span>
              {{ sortLabel() }}
              <span class="material-symbols-outlined" style="font-size:14px">expand_more</span>
            </button>
            @if (showSortMenu()) {
              <div class="dropdown-menu">
                <button class="dropdown-item" [class.active]="activeSort() === 'newest'" (click)="setSort('newest')">Newest first</button>
                <button class="dropdown-item" [class.active]="activeSort() === 'oldest'" (click)="setSort('oldest')">Oldest first</button>
                <button class="dropdown-item" [class.active]="activeSort() === 'az'"     (click)="setSort('az')">A–Z</button>
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Filter chips -->
      <div class="chips-row">
        <button class="chip" [class.active]="activeFilter() === 'all'"   (click)="setFilter('all')">All</button>
        <button class="chip" [class.active]="activeFilter() === 'notes'" (click)="setFilter('notes')">Notes</button>
        <button class="chip" [class.active]="activeFilter() === 'tasks'" (click)="setFilter('tasks')">Tasks</button>
        <button class="chip" [class.active]="activeFilter() === 'audio'" (click)="setFilter('audio')">Audio</button>
      </div>

      @if (loading()) {
        <div class="empty-state">
          <span class="material-symbols-outlined empty-icon" style="animation:spin 0.7s linear infinite">progress_activity</span>
        </div>
      } @else if (filteredNotes().length === 0) {
        <div class="empty-state">
          <span class="material-symbols-outlined empty-icon">note_add</span>
          <div class="empty-title">Your inbox is empty</div>
          <div class="empty-text">Nothing loose yet — capture a thought to start.</div>
        </div>
      } @else {
        <div class="notes-grid">
          @for (note of filteredNotes(); track note.id) {
            <div class="note-card card card-hover" (click)="openNote(note)">

              <!-- Card header -->
              <div class="note-card-head">
                <div class="note-meta">
                  @if (note.type === 'todo') {
                    <span class="material-symbols-outlined type-icon">check_box</span>
                    <span class="type-label">Task</span>
                  } @else if (note.source === 'audio') {
                    <span class="material-symbols-outlined type-icon">mic</span>
                    <span class="type-label">Audio</span>
                  } @else {
                    <span class="material-symbols-outlined type-icon">description</span>
                    <span class="type-label type-{{ note.type }}">{{ note.type }}</span>
                  }
                </div>

                @if (note.transcriptionStatus === 'pending') {
                  <div class="sync-pill">
                    <span class="material-symbols-outlined" style="font-size:12px;animation:spin 1.5s linear infinite">sync</span>
                    Transcribing…
                  </div>
                } @else {
                  <div class="sync-pill sync-{{ note.syncStatus }}">
                    <span class="sync-dot"></span>
                    {{ syncLabel(note.syncStatus) }}
                  </div>
                }

                <!-- Context menu -->
                <div class="dropdown-wrap" (click)="$event.stopPropagation()">
                  <button class="btn btn-ghost btn-icon btn-xs more-btn"
                    (click)="toggleNoteMenu(note.id)">
                    <span class="material-symbols-outlined" style="font-size:18px">more_horiz</span>
                  </button>
                  @if (openMenuNoteId() === note.id) {
                    <div class="dropdown-menu dropdown-menu-right">
                      <button class="dropdown-item" (click)="archiveNote(note); $event.stopPropagation()">
                        <span class="material-symbols-outlined" style="font-size:15px">archive</span>
                        Archive
                      </button>
                      <button class="dropdown-item danger" (click)="deleteNote(note); $event.stopPropagation()">
                        <span class="material-symbols-outlined" style="font-size:15px">delete</span>
                        Delete
                      </button>
                    </div>
                  }
                </div>
              </div>

              <!-- Task content -->
              @if (note.type === 'todo') {
                <div class="task-content">
                  <span class="task-checkbox"></span>
                  <div>
                    <div class="note-title">{{ note.title || note.content.slice(0, 60) }}</div>
                    @if (note.title && note.content) {
                      <div class="note-body">{{ getPreview(note.content) }}</div>
                    }
                  </div>
                </div>
                @if (note.reminderAt) {
                  <div class="task-due" [class.overdue]="isPast(note.reminderAt)">
                    <span class="material-symbols-outlined" style="font-size:14px">calendar_today</span>
                    <span>{{ isPast(note.reminderAt) ? 'Due today' : (note.reminderAt | date:'MMM d') }}</span>
                  </div>
                }

              <!-- Audio content -->
              } @else if (note.source === 'audio' && (note.localAudioPath || note.audioUrl)) {
                <div class="audio-player" (click)="$event.stopPropagation()">
                  <button class="btn btn-icon play-btn" (click)="togglePlay(note)">
                    <span class="material-symbols-outlined" style="font-size:18px">{{ isPlaying(note) ? 'pause' : 'play_arrow' }}</span>
                  </button>
                  <div class="progress-track" (click)="seekAudio($event, note)">
                    <div class="progress-fill" [style.width.%]="getProgress(note)"></div>
                  </div>
                  <span class="audio-duration">{{ getAudioDuration(note) }}</span>
                </div>
                @if (note.title) {
                  <div class="audio-title">{{ note.title }}</div>
                }
                <audio
                  [id]="'audio-' + note.id"
                  [src]="note.audioUrl || note.localAudioPath"
                  (timeupdate)="onTimeUpdate($event, note)"
                  (ended)="onAudioEnded(note)"
                  style="display:none"
                ></audio>

              <!-- Default note -->
              } @else {
                @if (note.title) {
                  <div class="note-title">{{ note.title }}</div>
                }
                <div class="note-body">{{ getPreview(note.content) }}</div>
              }

              <!-- Footer -->
              <div class="note-footer">
                <span class="note-date">{{ note.createdAt | date:'MMM d, h:mm a' }}</span>
                @if (note.tags && note.tags.length > 0) {
                  <div class="note-tags">
                    @for (tag of note.tags.slice(0, 2); track tag) {
                      <span class="tag-pill">{{ tag }}</span>
                    }
                  </div>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>

    <!-- FAB -->
    <button class="inbox-fab btn btn-primary" (click)="openCapture()">
      <span class="material-symbols-outlined" style="font-size:22px">add</span>
    </button>
  `,
  styles: [`
    .notes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(276px, 1fr));
      gap: 14px;
    }

    .note-card {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 16px;
    }

    .note-card-head {
      display: flex;
      align-items: center;
      gap: 7px;
    }

    .note-meta {
      display: flex;
      align-items: center;
      gap: 5px;
      flex: 1;
    }

    .type-icon {
      font-size: 16px;
      color: var(--accent);
    }

    .type-label {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      color: var(--accent);
    }

    .sync-pill {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 2px 7px;
      border-radius: var(--r-xs);
      font-size: 10px;
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--text-3);
    }

    .sync-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: currentColor;
    }

    .sync-synced  { color: var(--green); }
    .sync-pending { color: var(--accent); }
    .sync-conflict, .sync-failed { color: var(--red); }
    .sync-syncing { color: var(--orange); }

    .task-content {
      display: flex;
      gap: 10px;
      align-items: flex-start;
    }

    .task-checkbox {
      width: 16px;
      height: 16px;
      border-radius: 4px;
      border: 2px solid var(--border-2);
      flex-shrink: 0;
      margin-top: 2px;
    }

    .task-due {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      color: var(--text-3);
    }

    .task-due.overdue { color: var(--red); }

    .audio-player {
      display: flex;
      align-items: center;
      gap: 10px;
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: var(--r-sm);
      padding: 7px 10px;
    }

    .play-btn {
      background: color-mix(in oklch, var(--accent) 12%, transparent) !important;
      color: var(--accent) !important;
      width: 30px !important;
      height: 30px !important;
      flex-shrink: 0;
    }

    .progress-track {
      flex: 1;
      height: 4px;
      background: var(--border-2);
      border-radius: 2px;
      cursor: pointer;
      position: relative;
    }

    .progress-fill {
      height: 100%;
      background: var(--accent);
      border-radius: 2px;
      transition: width 0.1s;
    }

    .audio-duration {
      font-size: 11px;
      font-family: monospace;
      color: var(--text-3);
      white-space: nowrap;
    }

    .audio-title {
      font-size: 13px;
      font-style: italic;
      color: var(--text-3);
    }

    .note-title {
      font-size: 15px;
      font-weight: 600;
      line-height: 1.3;
      color: var(--text);
    }

    .note-body {
      font-size: 12.5px;
      line-height: 1.5;
      color: var(--text-3);
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .note-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-top: auto;
    }

    .note-date {
      font-size: 11px;
      color: var(--text-3);
    }

    .note-tags {
      display: flex;
      gap: 4px;
    }

    .tag-pill {
      font-size: 10px;
      padding: 2px 7px;
      border-radius: 999px;
      background: color-mix(in oklch, var(--accent) 14%, transparent);
      color: var(--accent);
    }

    .more-btn { flex-shrink: 0; }

    /* Sort / context dropdowns */
    .dropdown-wrap {
      position: relative;
    }

    .dropdown-menu {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      z-index: 200;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--r-sm);
      box-shadow: var(--sh-lg);
      min-width: 160px;
      padding: 4px;
      animation: fade-up 0.12s ease;
    }

    .dropdown-menu-right { left: auto; right: 0; }

    .dropdown-item {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 7px 10px;
      border-radius: var(--r-xs);
      background: none;
      border: none;
      font-family: inherit;
      font-size: 13px;
      color: var(--text);
      cursor: pointer;
      text-align: left;
      transition: background var(--t);

      &:hover { background: var(--surface-2); }
      &.active { color: var(--accent); }
      &.danger { color: var(--red); }
    }

    .sort-trigger {
      gap: 5px;
    }

    /* FAB */
    .inbox-fab {
      position: fixed;
      bottom: 88px;
      right: 24px;
      z-index: 100;
      width: 52px;
      height: 52px;
      border-radius: 16px;
      box-shadow: var(--sh-xl);
      padding: 0;
      justify-content: center;
    }
  `],
})
export class InboxComponent implements OnInit {
  private readonly notesRepo = inject(NotesRepository);
  private readonly authService = inject(AuthService);
  readonly _dialog = inject(MatDialog);

  readonly allNotes = signal<Note[]>([]);
  readonly loading = signal(true);
  readonly activeFilter = signal<FilterOption>('all');
  readonly activeSort = signal<SortOption>('newest');
  readonly showSortMenu = signal(false);
  readonly openMenuNoteId = signal<string | null>(null);

  private audioProgressMap = new Map<string, number>();
  private playingNoteId: string | null = null;

  readonly sortLabel = computed(() => {
    const map: Record<SortOption, string> = { newest: 'Newest first', oldest: 'Oldest first', az: 'A–Z' };
    return map[this.activeSort()];
  });

  readonly filteredNotes = computed(() => {
    const filter = this.activeFilter();
    const sort = this.activeSort();
    let notes = this.allNotes();
    if (filter === 'notes') notes = notes.filter(n => n.source === 'text' || n.source === 'canvas');
    else if (filter === 'tasks') notes = notes.filter(n => n.type === 'todo');
    else if (filter === 'audio') notes = notes.filter(n => n.source === 'audio');
    const sorted = [...notes];
    if (sort === 'newest') sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    else if (sort === 'oldest') sorted.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    else if (sort === 'az') sorted.sort((a, b) => (a.title ?? a.content).localeCompare(b.title ?? b.content));
    return sorted;
  });

  @HostListener('document:click')
  onDocumentClick(): void {
    this.showSortMenu.set(false);
    this.openMenuNoteId.set(null);
  }

  ngOnInit(): void { this.loadNotes(); }

  async loadNotes(): Promise<void> {
    this.loading.set(true);
    const userId = this.authService.currentUser()?.id ?? 'local';
    const all = await this.notesRepo.getByStatus(userId, 'loose');
    this.allNotes.set(all);
    this.loading.set(false);
  }

  setFilter(filter: FilterOption): void { this.activeFilter.set(filter); }

  setSort(sort: SortOption): void {
    this.activeSort.set(sort);
    this.showSortMenu.set(false);
  }

  toggleNoteMenu(noteId: string): void {
    this.openMenuNoteId.update(id => id === noteId ? null : noteId);
  }

  getPreview(content: string): string {
    return content.length > 180 ? content.slice(0, 180) + '…' : content;
  }

  syncLabel(status: string): string {
    const map: Record<string, string> = { synced: 'Synced', pending: 'Local', syncing: 'Syncing…', conflict: 'Conflict', failed: 'Error' };
    return map[status] ?? status;
  }

  isPast(date: Date | string | undefined): boolean {
    if (!date) return false;
    return new Date(date).getTime() < Date.now();
  }

  isPlaying(note: Note): boolean { return this.playingNoteId === note.id; }
  getProgress(note: Note): number { return this.audioProgressMap.get(note.id) ?? 0; }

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
      if (this.playingNoteId) {
        (document.getElementById(`audio-${this.playingNoteId}`) as HTMLAudioElement | null)?.pause();
      }
      this.playingNoteId = note.id;
      el.play();
    }
  }

  seekAudio(event: MouseEvent, note: Note): void {
    const el = document.getElementById(`audio-${note.id}`) as HTMLAudioElement | null;
    if (!el || isNaN(el.duration)) return;
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    el.currentTime = ((event.clientX - rect.left) / rect.width) * el.duration;
  }

  onTimeUpdate(event: Event, note: Note): void {
    const el = event.target as HTMLAudioElement;
    if (el.duration) {
      this.audioProgressMap.set(note.id, (el.currentTime / el.duration) * 100);
      this.allNotes.update(n => [...n]);
    }
  }

  onAudioEnded(note: Note): void {
    this.playingNoteId = null;
    this.audioProgressMap.set(note.id, 0);
  }

  openNote(note: Note): void {
    const isMobile = window.innerWidth < 600;
    this._dialog.open(NoteDetailDialogComponent, {
      data: { note },
      panelClass: isMobile ? ['note-detail-panel', 'note-detail-mobile'] : 'note-detail-panel',
      width: isMobile ? '100vw' : '560px',
      maxWidth: '100vw',
      position: isMobile ? { bottom: '0', left: '0' } : undefined,
    }).afterClosed().subscribe((result: NoteDetailDialogResult | undefined) => {
      if (result?.action === 'assigned' || result?.action === 'archived') {
        this.allNotes.update(notes => notes.filter(n => n.id !== result.noteId));
      }
    });
  }

  openCapture(): void { window.scrollTo({ top: 0, behavior: 'smooth' }); }

  async archiveNote(note: Note): Promise<void> {
    this.openMenuNoteId.set(null);
    await this.notesRepo.update(note.id, { status: 'archived' });
    this.allNotes.update(notes => notes.filter(n => n.id !== note.id));
  }

  async deleteNote(note: Note): Promise<void> {
    this.openMenuNoteId.set(null);
    await this.notesRepo.delete(note.id);
    this.allNotes.update(notes => notes.filter(n => n.id !== note.id));
  }
}
