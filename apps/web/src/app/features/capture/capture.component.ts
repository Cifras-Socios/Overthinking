import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  inject,
  signal,
  computed,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { NotesRepository } from '../../data-access/repositories/notes.repository';
import { AuthService } from '../../core/auth/auth.service';
import { AudioRecordingModalComponent } from '../audio-notes/audio-recording-modal/audio-recording-modal.component';
import type { AudioRecordingResult } from '../audio-notes/audio-recording-modal/audio-recording-modal.component';
import { AudioApiService, TranscriptionUsage } from '../../data-access/api-clients/audio-api.service';
import { SyncEngineService } from '../../data-access/sync-engine/sync-engine.service';
import { PlanService } from '../../core/services/plan.service';

@Component({
  selector: 'app-capture',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div class="capture-bar" [class.focused]="focused">
      <input
        class="capture-input"
        type="text"
        [(ngModel)]="content"
        placeholder="Capture a thought…"
        (focus)="focused = true"
        (blur)="focused = false"
        (keydown.enter)="saveNote()"
        (keydown.ctrl.enter)="saveNote()"
      />
      <div class="capture-actions">
        <button
          class="cap-btn"
          [class.disabled]="!planService.canUseAudio || transcriptionUsage()?.remainingSeconds === 0"
          [title]="micTooltip()"
          (click)="openAudioModal()"
          type="button"
        >
          <span class="material-symbols-outlined">mic</span>
        </button>
        <button class="cap-btn" title="Save as task" (click)="saveTodo()" type="button">
          <span class="material-symbols-outlined">check_box</span>
        </button>
        <button class="cap-btn" title="New canvas" (click)="openCanvas()" type="button">
          <span class="material-symbols-outlined">draw</span>
        </button>
        <button
          class="cap-send"
          title="Save note"
          (click)="saveNote()"
          [disabled]="!content.trim() || saving()"
          type="button"
        >
          @if (saving()) {
            <span class="material-symbols-outlined" style="animation:spin 0.6s linear infinite;font-size:16px">progress_activity</span>
          } @else {
            <span class="material-symbols-outlined" style="font-size:16px">send</span>
          }
        </button>
      </div>
    </div>

    @if (savedMessage()) {
      <div class="saved-toast">
        <span class="material-symbols-outlined" style="font-size:14px;color:var(--green)">check_circle</span>
        Saved!
      </div>
    }
  `,
  styles: [`
    :host { display: block; width: 100%; }

    .capture-bar {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--r-md);
      padding: 4px 4px 4px 14px;
      display: flex;
      align-items: center;
      gap: 4px;
      transition: border-color var(--t), box-shadow var(--t);

      &.focused {
        border-color: var(--accent);
        box-shadow: 0 0 0 3px var(--accent-s);
      }
    }

    .capture-input {
      flex: 1;
      background: transparent;
      border: none;
      outline: none;
      font-size: 15px;
      color: var(--text);
      padding: 8px 0;
      font-family: inherit;

      &::placeholder { color: var(--text-3); }
    }

    .capture-actions {
      display: flex;
      align-items: center;
      gap: 1px;
      flex-shrink: 0;
    }

    .cap-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      border-radius: var(--r-sm);
      background: none;
      border: none;
      color: var(--text-3);
      cursor: pointer;
      transition: color var(--t), background var(--t);

      .material-symbols-outlined { font-size: 18px; }

      &:hover { color: var(--accent); background: color-mix(in oklch, var(--accent) 8%, transparent); }
      &.disabled { opacity: 0.4; cursor: not-allowed; }
    }

    .cap-send {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      border-radius: var(--r-sm);
      background: var(--accent);
      border: none;
      color: var(--text-inv);
      cursor: pointer;
      margin-left: 3px;
      transition: background var(--t), opacity var(--t);

      &:hover { background: var(--accent-2); }
      &:disabled { opacity: 0.4; cursor: not-allowed; }
    }

    .saved-toast {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 12.5px;
      color: var(--green);
      margin-top: 6px;
      padding-left: 4px;
      animation: fade-up 0.2s ease;
    }
  `],
})
export class CaptureComponent implements OnInit {
  private readonly notesRepo = inject(NotesRepository);
  private readonly authService = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly audioApi = inject(AudioApiService);
  private readonly syncEngine = inject(SyncEngineService);
  readonly planService = inject(PlanService);

  @Input() showCancel = false;
  @Output() readonly cancel = new EventEmitter<void>();
  @Output() readonly saved = new EventEmitter<void>();

  content = '';
  focused = false;
  readonly saving = signal(false);
  readonly savedMessage = signal(false);
  readonly transcriptionUsage = signal<TranscriptionUsage | null>(null);

  readonly usageLabel = computed(() => {
    const u = this.transcriptionUsage();
    if (!u) return 'Audio transcription';
    return `${Math.floor(u.usedSeconds / 60)}m / ${Math.floor(u.limitSeconds / 60)}m transcribed`;
  });

  readonly micTooltip = computed(() => {
    if (!this.planService.canUseAudio) return 'Audio transcription is a Premium feature';
    const u = this.transcriptionUsage();
    if (!u) return 'Audio note';
    if (u.remainingSeconds === 0) return 'Transcription limit reached (60 min)';
    return `Audio note — ${Math.floor(u.remainingSeconds / 60)}m remaining`;
  });

  ngOnInit(): void {
    this.audioApi.getUsage().subscribe((usage) => this.transcriptionUsage.set(usage));
  }

  async saveNote(): Promise<void> {
    if (!this.content.trim() || this.saving()) return;
    await this.saveContent('note');
  }

  async saveTodo(): Promise<void> {
    if (!this.content.trim() || this.saving()) return;
    await this.saveContent('todo');
  }

  private async saveContent(type: 'note' | 'todo'): Promise<void> {
    this.saving.set(true);
    const userId = this.authService.currentUser()?.id ?? 'local';
    await this.notesRepo.create({
      id: `note_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      userId,
      content: this.content.trim(),
      status: 'loose',
      source: 'text',
      type,
    });
    this.content = '';
    this.saving.set(false);
    this.savedMessage.set(true);
    this.saved.emit();
    setTimeout(() => this.savedMessage.set(false), 2000);
  }

  openAudioModal(): void {
    this.dialog.open(AudioRecordingModalComponent, {
      width: '480px',
      maxWidth: '95vw',
      panelClass: 'audio-recording-dialog',
      disableClose: false,
    }).afterClosed().subscribe(async (result: AudioRecordingResult | null) => {
      if (!result) return;
      const userId = this.authService.currentUser()?.id ?? 'local';
      const audioUrl = URL.createObjectURL(result.audioBlob);
      const noteId = `note_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      const note = await this.notesRepo.create({
        id: noteId, userId, title: result.title,
        content: result.title ?? 'Audio note', status: 'loose',
        source: 'audio', type: 'note', localAudioPath: audioUrl,
        audioStatus: 'saved', transcriptionStatus: 'pending',
      });
      this.savedMessage.set(true);
      this.saved.emit();
      setTimeout(() => this.savedMessage.set(false), 2000);
      this.transcribeAfterSync(note.id, result.audioBlob, result.durationSeconds);
    });
  }

  private async transcribeAfterSync(noteId: string, audioBlob: Blob, durationSeconds: number): Promise<void> {
    try {
      await this.syncEngine.startSync();
      this.audioApi.transcribe(noteId, audioBlob, durationSeconds).subscribe({
        next: (transcribed) => {
          this.notesRepo.update(noteId, {
            content: transcribed.transcriptionText, transcriptionStatus: 'completed',
            transcriptionText: transcribed.transcriptionText, audioDurationSeconds: durationSeconds,
          });
          this.audioApi.getUsage().subscribe((u) => this.transcriptionUsage.set(u));
        },
        error: () => this.notesRepo.update(noteId, { transcriptionStatus: 'failed' }),
      });
    } catch {
      this.notesRepo.update(noteId, { transcriptionStatus: 'failed' });
    }
  }

  openCanvas(): void { this.router.navigate(['/app/canvas']); }
}
