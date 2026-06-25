import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
  computed,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import type { Note, Project } from '@overthinking/domain';
import { NotesApiService } from '../../../data-access/api-clients/notes-api.service';
import { ProjectsApiService } from '../../../data-access/api-clients/projects-api.service';
import { NotesRepository } from '../../../data-access/repositories/notes.repository';
import { SyncEngineService } from '../../../data-access/sync-engine/sync-engine.service';
import { liveQuery } from 'dexie';

export interface NoteDetailDialogData { note: Note }
export interface NoteDetailDialogResult {
  action: 'assigned' | 'archived' | 'deleted' | 'dismissed' | 'converted';
  noteId: string;
}

function suggestProject(note: Note, projects: Project[]): Project | null {
  if (!projects.length) return null;
  const text = [note.title ?? '', note.content, ...(note.tags ?? [])].join(' ').toLowerCase();
  const words = text.match(/\b\w{3,}\b/g) ?? [];
  if (!words.length) return null;
  let best: Project | null = null, top = 0;
  for (const p of projects) {
    const score = words.filter(w => [p.name, p.description ?? ''].join(' ').toLowerCase().includes(w)).length;
    if (score > top) { top = score; best = p; }
  }
  return top > 0 ? best : null;
}

function timeAgo(date: Date | string): string {
  const diff = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return new Date(date).toLocaleDateString('en', { month: 'short', day: 'numeric' });
}

@Component({
  selector: 'app-note-detail-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  template: `
    <div class="nd-root">

      <!-- ─── Top App Bar ─── -->
      <header class="nd-header">
        <div class="nd-header-left">
          <button class="nd-icon-btn" (click)="onClose()" aria-label="Go back">
            <span class="material-symbols-outlined">arrow_back</span>
          </button>
          <span class="nd-header-title">Note Detail</span>
        </div>
        <button class="nd-icon-btn nd-sync-btn" [title]="note.syncStatus">
          <span class="material-symbols-outlined" [class.synced]="note.syncStatus === 'synced'">
            {{ note.syncStatus === 'synced' ? 'cloud_done' : 'cloud_upload' }}
          </span>
        </button>
      </header>

      <!-- ─── Scrollable body ─── -->
      <main class="nd-body" #scrollArea>

        <!-- Editable title -->
        <h2
          #titleEl
          class="nd-title"
          contenteditable="true"
          spellcheck="false"
          (blur)="onTitleBlur($event)"
        >{{ note.title || note.content.slice(0, 80) }}</h2>

        <!-- Meta row -->
        <div class="nd-meta">
          <span class="nd-status-pill">Status: {{ statusLabel() }}</span>
          <span class="nd-created-label">Created: {{ createdLabel() }}</span>
        </div>

        <!-- Audio player -->
        @if (note.source === 'audio' && (note.audioUrl || note.localAudioPath)) {
          <div class="nd-audio">
            <button class="nd-play" (click)="togglePlay()">
              <span class="material-symbols-outlined">{{ isPlaying() ? 'pause' : 'play_arrow' }}</span>
            </button>
            <div class="nd-progress" (click)="seekAudio($event)">
              <div class="nd-progress-fill" [style.width.%]="progress()"></div>
            </div>
            <span class="nd-duration">{{ durationLabel() }}</span>
            <audio #audioEl
              [src]="note.audioUrl || note.localAudioPath"
              (timeupdate)="onTimeUpdate()"
              (ended)="onEnded()"
              (loadedmetadata)="onMetadata()"
            ></audio>
          </div>
        }

        <!-- Transcription status / result -->
        @if (note.source === 'audio') {
          @if (liveNote().transcriptionStatus === 'pending') {
            <div class="nd-transcription nd-transcription--pending">
              <span class="material-symbols-outlined nd-spin">sync</span>
              <span>Transcribing audio…</span>
            </div>
          } @else if (liveNote().transcriptionStatus === 'failed') {
            <div class="nd-transcription nd-transcription--failed">
              <span class="material-symbols-outlined">mic_off</span>
              <span>Transcription failed</span>
            </div>
          } @else if (liveNote().transcriptionText) {
            <div class="nd-transcription-card">
              <div class="nd-transcription-header">
                <span class="material-symbols-outlined">transcribe</span>
                <span class="nd-transcription-label">Transcription</span>
              </div>
              <p class="nd-transcription-text">{{ liveNote().transcriptionText }}</p>
            </div>
          }
        }

        <!-- Editable content -->
        <div
          #contentEl
          class="nd-content"
          contenteditable="true"
          spellcheck="false"
          (blur)="onContentBlur($event)"
        >{{ liveNote().title ? liveNote().content : '' }}</div>

        <!-- Tags -->
        @if (note.tags.length) {
          <div class="nd-tags">
            @for (tag of note.tags; track tag) {
              <span class="nd-tag"># {{ tag }}</span>
            }
          </div>
        }

        <!-- ─── Assign to project ─── -->
        <section class="nd-assign-section">

          <h3 class="nd-section-heading">Assign to Project</h3>

          @if (loadingProjects()) {
            <div class="nd-projects-loading">
              <span class="material-symbols-outlined nd-spin">sync</span>
              Loading projects…
            </div>
          } @else {
            <div class="nd-chips">
              @for (project of projects(); track project.id) {
                <button
                  class="nd-chip"
                  [class.nd-chip--on]="selectedProjectIds().has(project.id)"
                  (click)="toggleProject(project.id)"
                >
                  <span class="nd-chip-dot" [style.background]="project.color || '#7c3aed'"></span>
                  {{ project.name }}
                </button>
              }
            </div>
          }

          <!-- AI Suggestion -->
          @if (suggestedProject()) {
            <div class="nd-suggestion">
              <div class="nd-suggestion-glow"></div>
              <div class="nd-suggestion-inner">
                <div class="nd-suggestion-left">
                  <div class="nd-suggestion-avatar">
                    <span class="material-symbols-outlined">psychology</span>
                  </div>
                  <div>
                    <p class="nd-suggestion-label">Suggested</p>
                    <p class="nd-suggestion-name">{{ suggestedProject()!.name }}</p>
                  </div>
                </div>
                <button
                  class="nd-suggestion-add"
                  [class.nd-suggestion-add--active]="selectedProjectIds().has(suggestedProject()!.id)"
                  (click)="toggleProject(suggestedProject()!.id)"
                >
                  <span class="material-symbols-outlined">
                    {{ selectedProjectIds().has(suggestedProject()!.id) ? 'check' : 'add' }}
                  </span>
                  {{ selectedProjectIds().has(suggestedProject()!.id) ? 'Added' : 'Add' }}
                </button>
              </div>
            </div>
          }

        </section>
      </main>

      <!-- ─── Fixed footer ─── -->
      <footer class="nd-footer">
        <button
          class="nd-convert-btn"
          [disabled]="converting()"
          (click)="convertToTask()"
        >
          <span class="material-symbols-outlined">
            {{ converting() ? 'sync' : 'task_alt' }}
          </span>
          {{ converting() ? 'Converting…' : 'Convert to Task' }}
        </button>
        <div class="nd-footer-icons">
          <button class="nd-footer-icon-btn" (click)="archiveNote()" title="Archive">
            <span class="material-symbols-outlined">archive</span>
          </button>
          <button class="nd-footer-icon-btn nd-footer-icon-btn--delete" (click)="deleteNote()" title="Delete">
            <span class="material-symbols-outlined">delete</span>
          </button>
        </div>
      </footer>

    </div>
  `,
  styles: [`
    :host { display: contents; }

    /* ─── Root ─── */
    .nd-root {
      display: flex;
      flex-direction: column;
      background: var(--ot-background);
      color: var(--ot-on-surface);
      font-family: var(--ot-font);
      width: 100%;
      height: 100%;
      min-height: 0;
      overflow: hidden;
      -webkit-font-smoothing: antialiased;
    }

    /* ─── Header ─── */
    .nd-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 16px;
      height: 64px;
      border-bottom: 1px solid var(--ot-outline-variant);
      flex-shrink: 0;
      background: var(--ot-surface);
    }

    .nd-header-left {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .nd-header-title {
      font-size: 20px;
      font-weight: 700;
      color: var(--ot-on-surface);
      letter-spacing: 0;
    }

    .nd-icon-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: none;
      background: transparent;
      color: var(--ot-on-surface);
      cursor: pointer;
      transition: background 0.15s;
    }
    .nd-icon-btn:hover { background: var(--ot-surface-container-high); }

    .nd-sync-btn .material-symbols-outlined { color: var(--ot-on-surface-variant); }
    .nd-sync-btn .material-symbols-outlined.synced { color: var(--ot-primary); }

    /* ─── Scrollable body ─── */
    .nd-body {
      flex: 1;
      overflow-y: auto;
      padding: 32px 24px 120px;
      display: flex;
      flex-direction: column;
      gap: 0;
      min-height: 0;
      scrollbar-width: thin;
      scrollbar-color: var(--ot-outline-variant) var(--ot-background);
    }

    /* ─── Editable title ─── */
    .nd-title {
      font-size: clamp(28px, 6vw, 36px);
      font-weight: 900;
      line-height: 1.15;
      letter-spacing: 0;
      color: var(--ot-on-surface);
      margin: 0 0 24px;
      outline: none;
      word-break: break-word;
    }
    .nd-title:focus { color: var(--ot-primary); }

    /* ─── Meta ─── */
    .nd-meta {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 32px;
    }

    .nd-status-pill {
      font-size: 12px;
      font-weight: 500;
      padding: 4px 12px;
      border-radius: 9999px;
      background: var(--ot-secondary-container);
      border: 1px solid var(--ot-outline);
      color: var(--ot-on-surface-variant);
    }

    .nd-created-label {
      font-size: 13px;
      color: var(--ot-secondary);
    }

    /* ─── Audio ─── */
    .nd-audio {
      display: flex;
      align-items: center;
      gap: 10px;
      background: var(--ot-surface-container-high);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 12px;
      padding: 10px 14px;
      margin-bottom: 24px;
    }
    .nd-play {
      display: flex; align-items: center; justify-content: center;
      width: 36px; height: 36px; border-radius: 50%;
      background: rgba(167,139,250,0.15); border: none;
      color: var(--ot-primary); cursor: pointer; flex-shrink: 0;
    }
    .nd-progress {
      flex: 1; height: 4px; background: rgba(255,255,255,0.1);
      border-radius: 2px; cursor: pointer;
    }
    .nd-progress-fill {
      height: 100%; background: var(--ot-primary); border-radius: 2px;
      transition: width 0.1s linear;
    }
    .nd-duration {
      font-size: 11px; font-family: monospace;
      color: var(--ot-secondary); white-space: nowrap;
    }

    /* ─── Editable content ─── */
    .nd-content {
      font-size: 17px;
      line-height: 1.75;
      color: var(--ot-on-surface-variant);
      margin-bottom: 24px;
      outline: none;
      min-height: 100px;
      word-break: break-word;
      white-space: pre-wrap;
    }
    .nd-content:focus { color: var(--ot-on-surface); }
    .nd-content:empty::before {
      content: 'Write something…';
      color: var(--ot-outline);
    }

    /* ─── Tags ─── */
    .nd-tags {
      display: flex; flex-wrap: wrap; gap: 6px;
      margin-bottom: 32px;
    }
    .nd-tag {
      font-size: 11px; padding: 3px 10px;
      border-radius: 9999px;
      background: rgba(167, 139, 250, 0.18); color: var(--ot-primary-fixed-dim);
    }

    /* ─── Assign section ─── */
    .nd-assign-section {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .nd-section-heading {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0;
      text-transform: uppercase;
      color: var(--ot-secondary);
      margin: 0;
    }

    .nd-projects-loading {
      display: flex; align-items: center; gap: 8px;
      font-size: 13px; color: var(--ot-outline);
    }
    .nd-spin { animation: spin 1.2s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* ─── Chips ─── */
    .nd-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .nd-chip {
      display: flex; align-items: center; gap: 6px;
      padding: 8px 16px;
      border-radius: 8px;
      background: #121215;
      border: 1px solid #27272a;
      color: #fafafa;
      font-size: 13px;
      cursor: pointer;
      transition: border-color 0.15s, background 0.15s;
    }
    .nd-chip:hover { border-color: #a78bfa; }
    .nd-chip--on {
      background: rgba(124,58,237,0.15) !important;
      border-color: #7c3aed !important;
      color: #c4b5fd !important;
    }

    .nd-chip-dot {
      width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0;
    }

    /* ─── Suggestion card ─── */
    .nd-suggestion {
      position: relative;
      background: #0c0c0f;
      border: 1px solid #27272a;
      border-radius: 12px;
      overflow: hidden;
    }

    .nd-suggestion-glow {
      position: absolute;
      top: -40px; right: -40px;
      width: 128px; height: 128px;
      background: rgba(167,139,250,0.08);
      border-radius: 50%;
      filter: blur(32px);
      pointer-events: none;
      transition: background 0.2s;
    }
    .nd-suggestion:hover .nd-suggestion-glow {
      background: rgba(167,139,250,0.16);
    }

    .nd-suggestion-inner {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px;
      gap: 12px;
    }

    .nd-suggestion-left {
      display: flex; align-items: center; gap: 12px;
    }

    .nd-suggestion-avatar {
      display: flex; align-items: center; justify-content: center;
      width: 36px; height: 36px; border-radius: 8px;
      background: #7c3aed; flex-shrink: 0;
    }
    .nd-suggestion-avatar .material-symbols-outlined {
      font-size: 20px; color: #ede9fe;
    }

    .nd-suggestion-label {
      font-size: 10px; font-weight: 700;
      letter-spacing: 0.1em; text-transform: uppercase;
      color: #a78bfa; margin: 0 0 3px;
    }
    .nd-suggestion-name {
      font-size: 14px; font-weight: 700; color: #fafafa; margin: 0;
    }

    .nd-suggestion-add {
      display: flex; align-items: center; gap: 4px;
      padding: 6px 14px; border-radius: 8px;
      background: #a78bfa; border: none;
      color: #0a0012; font-size: 12px; font-weight: 700;
      cursor: pointer; white-space: nowrap;
      transition: filter 0.15s, background 0.15s;
    }
    .nd-suggestion-add:hover { filter: brightness(1.1); }
    .nd-suggestion-add--active {
      background: #7c3aed !important; color: #ede9fe !important;
    }
    .nd-suggestion-add .material-symbols-outlined {
      font-size: 16px;
    }

    /* ─── Footer ─── */
    .nd-footer {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px 20px;
      background: rgba(9,9,11,0.85);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-top: 1px solid #27272a;
      flex-shrink: 0;
    }

    .nd-convert-btn {
      flex: 1;
      display: flex; align-items: center; justify-content: center;
      gap: 8px; height: 48px;
      border-radius: 12px;
      background: transparent;
      border: 1.5px solid #a78bfa;
      color: #a78bfa;
      font-size: 14px; font-weight: 700;
      font-family: inherit;
      cursor: pointer;
      transition: background 0.15s;
    }
    .nd-convert-btn:hover:not(:disabled) { background: rgba(167,139,250,0.06); }
    .nd-convert-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .nd-convert-btn .material-symbols-outlined { font-size: 20px; }

    .nd-footer-icons {
      display: flex; align-items: center; gap: 8px;
    }

    .nd-footer-icon-btn {
      display: flex; align-items: center; justify-content: center;
      width: 48px; height: 48px; border-radius: 12px;
      background: transparent;
      border: 1px solid #27272a;
      color: #71717a;
      cursor: pointer;
      transition: all 0.15s;
    }
    .nd-footer-icon-btn:hover {
      color: #fafafa; background: #18181b;
    }
    .nd-footer-icon-btn--delete:hover {
      color: #ef4444; background: rgba(239,68,68,0.08);
      border-color: rgba(239,68,68,0.3);
    }
    .nd-footer-icon-btn .material-symbols-outlined { font-size: 20px; }

    /* ─── Transcription ─── */
    .nd-transcription {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      padding: 10px 14px;
      border-radius: 10px;
      margin-bottom: 20px;
    }
    .nd-transcription--pending {
      background: rgba(167,139,250,0.08);
      border: 1px solid rgba(167,139,250,0.2);
      color: #a78bfa;
    }
    .nd-transcription--failed {
      background: rgba(239,68,68,0.08);
      border: 1px solid rgba(239,68,68,0.2);
      color: #f87171;
    }
    .nd-transcription .material-symbols-outlined { font-size: 18px; }

    .nd-transcription-card {
      background: #121215;
      border: 1px solid #27272a;
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 20px;
    }
    .nd-transcription-header {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 10px;
    }
    .nd-transcription-header .material-symbols-outlined {
      font-size: 16px;
      color: #a78bfa;
    }
    .nd-transcription-label {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #a78bfa;
    }
    .nd-transcription-text {
      font-size: 15px;
      line-height: 1.7;
      color: #d4d4d8;
      margin: 0;
      white-space: pre-wrap;
    }
  `],
})
export class NoteDetailDialogComponent implements OnInit, OnDestroy {
  @ViewChild('audioEl') audioElRef?: ElementRef<HTMLAudioElement>;
  @ViewChild('titleEl') titleElRef?: ElementRef<HTMLElement>;
  @ViewChild('contentEl') contentElRef?: ElementRef<HTMLElement>;

  private readonly dialogRef = inject(MatDialogRef<NoteDetailDialogComponent>);
  private readonly data = inject<NoteDetailDialogData>(MAT_DIALOG_DATA);
  private readonly notesApi = inject(NotesApiService);
  private readonly notesRepo = inject(NotesRepository);
  private readonly projectsApi = inject(ProjectsApiService);
  private readonly syncEngine = inject(SyncEngineService);
  private readonly snackBar = inject(MatSnackBar);

  readonly note = this.data.note;

  // Live note data — updates reactively when transcription completes
  readonly liveNote = signal<Note>(this.data.note);
  private liveNoteSub?: { unsubscribe(): void };

  readonly projects = signal<Project[]>([]);
  readonly loadingProjects = signal(true);
  readonly converting = signal(false);

  readonly selectedProjectIds = signal<Set<string>>(new Set());

  // Audio
  readonly isPlaying = signal(false);
  readonly progress = signal(0);
  readonly duration = signal(0);

  readonly durationLabel = computed(() => {
    const d = Math.floor(this.duration());
    return `${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')}`;
  });

  readonly statusLabel = computed(() => ({
    loose: 'Loose', suggested: 'Suggested', classified: 'Classified',
    resolved: 'Resolved', archived: 'Archived',
  }[this.note.status] ?? this.note.status));

  readonly createdLabel = computed(() => timeAgo(this.note.createdAt));

  readonly suggestedProject = computed(() => suggestProject(this.note, this.projects()));

  ngOnInit(): void {
    this.projectsApi.getAll().subscribe({
      next: (projects) => {
        this.projects.set(projects);
        this.loadingProjects.set(false);
        const s = suggestProject(this.note, projects);
        if (s) this.selectedProjectIds.set(new Set([s.id]));
      },
      error: () => this.loadingProjects.set(false),
    });

    // Live-update note from IndexedDB (transcription arrives asynchronously)
    const obs = liveQuery(() => this.notesRepo.getById(this.note.id));
    this.liveNoteSub = obs.subscribe((n) => {
      if (n) this.liveNote.set(n);
    });
  }

  ngOnDestroy(): void {
    this.liveNoteSub?.unsubscribe();
    // Auto-assign if projects are selected but not yet saved
    const ids = [...this.selectedProjectIds()];
    if (ids.length && this.note.status !== 'classified') {
      this.notesRepo.assignToProjects(this.note.id, ids);
    }
  }

  toggleProject(projectId: string): void {
    this.selectedProjectIds.update(set => {
      const next = new Set(set);
      next.has(projectId) ? next.delete(projectId) : next.add(projectId);
      return next;
    });
  }

  onClose(): void {
    const ids = [...this.selectedProjectIds()];
    if (ids.length) {
      this.notesRepo.assignToProjects(this.note.id, ids).then(() => {
        this.snackBar.open('Note assigned — syncing…', undefined, { duration: 2000 });
      });
      this.dialogRef.close({ action: 'assigned', noteId: this.note.id } satisfies NoteDetailDialogResult);
    } else {
      this.dialogRef.close({ action: 'dismissed', noteId: this.note.id } satisfies NoteDetailDialogResult);
    }
  }

  async convertToTask(): Promise<void> {
    this.converting.set(true);

    // Ensure note exists on server before converting
    if (this.note.syncStatus !== 'synced') {
      this.snackBar.open('Syncing note…', undefined, { duration: 1500 });
      await this.syncEngine.startSync();
    }

    const taskTitle = this.titleElRef?.nativeElement.textContent?.trim()
      || this.note.title
      || this.note.content.slice(0, 80);

    this.notesApi.convertToTask(this.note.id, {
      taskTitle,
      priority: 'medium',
      markNoteAsResolved: true,
    }).subscribe({
      next: () => {
        this.converting.set(false);
        this.snackBar.open('Converted to task ✓', undefined, { duration: 2500 });
        this.dialogRef.close({ action: 'converted', noteId: this.note.id } satisfies NoteDetailDialogResult);
      },
      error: (err) => {
        this.converting.set(false);
        const msg = err?.error?.message?.message ?? 'Failed to convert';
        this.snackBar.open(msg, undefined, { duration: 3000 });
      },
    });
  }

  archiveNote(): void {
    this.notesRepo.update(this.note.id, { status: 'archived' }).then(() => {
      this.dialogRef.close({ action: 'archived', noteId: this.note.id } satisfies NoteDetailDialogResult);
    });
  }

  deleteNote(): void {
    this.notesRepo.delete(this.note.id).then(() => {
      this.dialogRef.close({ action: 'deleted', noteId: this.note.id } satisfies NoteDetailDialogResult);
    });
  }

  // Inline editing
  onTitleBlur(event: Event): void {
    const text = (event.target as HTMLElement).textContent?.trim() ?? '';
    if (text && text !== (this.note.title || this.note.content.slice(0, 80))) {
      this.notesRepo.update(this.note.id, { title: text });
    }
  }

  onContentBlur(event: Event): void {
    const text = (event.target as HTMLElement).textContent?.trim() ?? '';
    if (text && text !== this.note.content) {
      this.notesRepo.update(this.note.id, { content: text });
    }
  }

  // Audio
  onMetadata(): void {
    const el = this.audioElRef?.nativeElement;
    if (el) this.duration.set(el.duration);
  }

  togglePlay(): void {
    const el = this.audioElRef?.nativeElement;
    if (!el) return;
    if (this.isPlaying()) { el.pause(); this.isPlaying.set(false); }
    else { el.play(); this.isPlaying.set(true); }
  }

  onTimeUpdate(): void {
    const el = this.audioElRef?.nativeElement;
    if (el?.duration) this.progress.set((el.currentTime / el.duration) * 100);
  }

  onEnded(): void { this.isPlaying.set(false); this.progress.set(0); }

  seekAudio(event: MouseEvent): void {
    const el = this.audioElRef?.nativeElement;
    if (!el || isNaN(el.duration)) return;
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    el.currentTime = ((event.clientX - rect.left) / rect.width) * el.duration;
  }
}
