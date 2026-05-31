import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NotesRepository } from '../../data-access/repositories/notes.repository';
import { AuthService } from '../../core/auth/auth.service';
import { AudioRecordingModalComponent } from '../audio-notes/audio-recording-modal/audio-recording-modal.component';
import type { AudioRecordingResult } from '../audio-notes/audio-recording-modal/audio-recording-modal.component';

@Component({
  selector: 'app-capture',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule,
    MatTooltipModule,
  ],
  template: `
    <div class="capture-bar">
      <div class="capture-input-wrap">
        <input
          class="capture-input"
          type="text"
          [(ngModel)]="content"
          placeholder="Capture a thought..."
          (keydown.ctrl.enter)="saveNote()"
          (keydown.enter)="saveNote()"
        />
      </div>
      <div class="capture-actions">
        <button
          mat-icon-button
          class="action-btn"
          aria-label="Record audio note"
          (click)="openAudioModal()"
          matTooltip="Audio note"
        >
          <mat-icon>mic</mat-icon>
        </button>
        <button
          mat-icon-button
          class="action-btn"
          aria-label="Save as task"
          (click)="saveTodo()"
          matTooltip="Save as task"
        >
          <mat-icon>check_box</mat-icon>
        </button>
        <button
          mat-icon-button
          class="action-btn"
          aria-label="Open canvas"
          (click)="openCanvas()"
          matTooltip="New canvas"
        >
          <mat-icon>draw</mat-icon>
        </button>
        <button
          mat-icon-button
          class="action-btn send-btn"
          aria-label="Save note"
          (click)="saveNote()"
          [disabled]="!content.trim() || saving()"
          matTooltip="Save note"
        >
          <mat-icon>send</mat-icon>
        </button>
      </div>
    </div>
    @if (savedMessage()) {
      <div class="saved-toast">
        <mat-icon>check_circle</mat-icon>
        Saved!
      </div>
    }
  `,
  styles: [
    `
    :host {
      display: block;
      width: 100%;
    }

    .capture-bar {
      background: #121215;
      border: 1px solid #27272a;
      border-radius: 12px;
      padding: 4px 4px 4px 16px;
      display: flex;
      align-items: center;
      gap: 4px;
      transition: box-shadow 0.2s;
    }

    .capture-bar:focus-within {
      box-shadow: 0 0 0 2px rgba(167, 139, 250, 0.4);
    }

    .capture-input-wrap {
      flex: 1;
      min-width: 0;
    }

    .capture-input {
      width: 100%;
      background: transparent;
      border: none;
      outline: none;
      font-size: 16px;
      color: #fafafa;
      padding: 8px 0;
      font-family: inherit;
    }

    .capture-input::placeholder {
      color: #71717a;
    }

    .capture-actions {
      display: flex;
      align-items: center;
      gap: 2px;
      flex-shrink: 0;
    }

    .action-btn {
      color: #a1a1aa !important;
      transition: color 0.15s !important;
    }

    .action-btn:hover {
      color: #a78bfa !important;
    }

    .send-btn {
      background: #a78bfa !important;
      color: #0a0012 !important;
      border-radius: 8px !important;
      width: 36px !important;
      height: 36px !important;
      line-height: 36px !important;
      margin-left: 4px;
    }

    .send-btn:hover {
      background: #c4b5fd !important;
      color: #0a0012 !important;
    }

    .send-btn:disabled {
      background: rgba(167, 139, 250, 0.3) !important;
    }

    .saved-toast {
      display: flex;
      align-items: center;
      gap: 6px;
      color: #34d399;
      font-size: 13px;
      margin-top: 8px;
      padding-left: 4px;
    }

    .saved-toast mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }
  `,
  ],
})
export class CaptureComponent {
  private readonly notesRepo = inject(NotesRepository);
  private readonly authService = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);

  @Input() showCancel = false;
  @Output() readonly cancel = new EventEmitter<void>();
  @Output() readonly saved = new EventEmitter<void>();

  content = '';
  readonly saving = signal(false);
  readonly savedMessage = signal(false);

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
    this.dialog
      .open(AudioRecordingModalComponent, {
        width: '480px',
        maxWidth: '95vw',
        panelClass: 'audio-recording-dialog',
        disableClose: false,
      })
      .afterClosed()
      .subscribe(async (result: AudioRecordingResult | null) => {
        if (!result) return;

        const userId = this.authService.currentUser()?.id ?? 'local';
        const audioUrl = URL.createObjectURL(result.audioBlob);

        await this.notesRepo.create({
          id: `note_${Date.now()}_${Math.random().toString(36).slice(2)}`,
          userId,
          title: result.title,
          content: result.title ?? 'Audio note',
          status: 'loose',
          source: 'audio',
          type: 'note',
          localAudioPath: audioUrl,
          audioStatus: 'saved',
          transcriptionStatus: 'pending',
        });

        this.savedMessage.set(true);
        this.saved.emit();
        setTimeout(() => this.savedMessage.set(false), 2000);
      });
  }

  openCanvas(): void {
    this.router.navigate(['/app/canvas']);
  }
}
