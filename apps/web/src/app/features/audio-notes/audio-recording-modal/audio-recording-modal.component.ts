import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogRef } from '@angular/material/dialog';

export interface AudioRecordingResult {
  title?: string;
  audioBlob: Blob;
  projectId?: string;
  durationSeconds: number;
}

type RecordingState = 'recording' | 'review';

@Component({
  selector: 'app-audio-recording-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  template: `
    <div class="modal-container">
      <!-- State 1: Recording -->
      @if (state() === 'recording') {
        <div class="state-panel">
          <div class="modal-header">
            <h2 class="modal-title">Record Note</h2>
            <button mat-icon-button (click)="cancel()">
              <mat-icon>close</mat-icon>
            </button>
          </div>

          <div class="recording-body">
            <!-- Timer -->
            <div class="timer-display">{{ elapsedDisplay() }}</div>

            <!-- Waveform -->
            <div class="waveform-container">
              @for (bar of waveformBars; track bar.delay) {
                <div
                  class="waveform-bar"
                  [style.animation-delay]="bar.delay"
                  [style.height.px]="bar.baseHeight"
                ></div>
              }
            </div>

            <!-- Status -->
            <div class="status-row">
              <mat-icon class="status-icon">cloud_done</mat-icon>
              <span class="status-text">Saved locally while recording</span>
            </div>
          </div>

          <div class="recording-actions">
            <button mat-button class="cancel-btn" (click)="cancel()">Cancel</button>
            <button mat-button class="stop-btn" (click)="stopRecording()">
              <mat-icon>stop_circle</mat-icon>
              Stop
            </button>
          </div>
        </div>
      }

      <!-- State 2: Review -->
      @if (state() === 'review') {
        <div class="state-panel">
          <div class="modal-header">
            <h2 class="modal-title">Review Note</h2>
            <button mat-icon-button (click)="cancel()">
              <mat-icon>close</mat-icon>
            </button>
          </div>

          <div class="review-body">
            <!-- Audio Player -->
            <div class="audio-player">
              <button mat-icon-button class="play-btn" (click)="togglePlayback()">
                <mat-icon>{{ isPlaying() ? 'pause' : 'play_arrow' }}</mat-icon>
              </button>
              <div class="progress-area">
                <div class="progress-track" (click)="seekAudio($event)">
                  <div class="progress-fill" [style.width.%]="playbackProgress()"></div>
                </div>
              </div>
              <span class="duration-text">{{ currentTimeDisplay() }} / {{ durationDisplay() }}</span>
            </div>

            <!-- Info notice -->
            <div class="info-notice">
              <mat-icon class="info-icon">info</mat-icon>
              <p>This audio will be transcribed when online.</p>
            </div>

            <!-- Title input -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Title <span class="optional-label">(Optional)</span></mat-label>
              <input matInput [(ngModel)]="noteTitle" placeholder="e.g., Morning thoughts..." />
            </mat-form-field>

            <!-- Add to project -->
            <div class="project-row">
              <button mat-button color="primary" class="add-project-btn">
                <mat-icon>add</mat-icon>
                Add project
              </button>
            </div>
          </div>

          <div class="review-actions">
            <button mat-stroked-button class="record-again-btn" (click)="recordAgain()">
              <mat-icon>mic</mat-icon>
              Record again
            </button>
            <div class="review-bottom-row">
              <button mat-button class="cancel-btn" (click)="cancel()">Cancel</button>
              <button mat-raised-button color="primary" class="save-btn" (click)="saveNote()">
                Save as note
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .modal-container {
      width: 100%;
      max-width: 480px;
      min-height: 520px;
      background: var(--ot-surface-container-lowest);
      color: var(--ot-on-surface);
      display: flex;
      flex-direction: column;
      position: relative;
      border-radius: 12px;
      overflow: hidden;
      font-family: var(--ot-font);
    }

    .state-panel {
      display: flex;
      flex-direction: column;
      height: 100%;
      padding: 24px;
      flex: 1;
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 32px;
    }

    .modal-title {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: var(--ot-on-surface);
      letter-spacing: 0;
    }

    /* Recording state */
    .recording-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 48px;
    }

    .timer-display {
      font-size: 64px;
      font-weight: 500;
      color: var(--ot-on-surface);
      letter-spacing: 0;
      font-variant-numeric: tabular-nums;
    }

    .waveform-container {
      display: flex;
      align-items: center;
      gap: 4px;
      height: 48px;
      width: 100%;
      justify-content: center;
    }

    .waveform-bar {
      width: 4px;
      background: var(--ot-primary);
      border-radius: 9999px;
      animation: waveform-pulse 1s infinite alternate ease-in-out;
    }

    @keyframes waveform-pulse {
      0% { height: 10px; }
      100% { height: 40px; }
    }

    .status-row {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      color: var(--ot-on-surface-variant);
    }

    .status-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: var(--ot-tertiary);
    }

    .status-text {
      color: var(--ot-on-surface-variant);
    }

    .recording-actions {
      display: flex;
      gap: 16px;
      margin-top: 24px;
    }

    .cancel-btn {
      flex: 1;
      color: var(--ot-on-surface-variant) !important;
    }

    .stop-btn {
      flex: 1;
      background: rgba(239, 68, 68, 0.1) !important;
      color: var(--ot-error) !important;
      border: 1px solid rgba(239, 68, 68, 0.2) !important;
      border-radius: 8px !important;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    /* Review state */
    .review-body {
      flex: 1;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 24px;
      padding-bottom: 16px;
    }

    .audio-player {
      background: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 12px;
      padding: 16px;
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .play-btn {
      width: 40px !important;
      height: 40px !important;
      border-radius: 50% !important;
      background: var(--ot-primary) !important;
      color: var(--ot-on-primary) !important;
      flex-shrink: 0;
    }

    .progress-area {
      flex: 1;
    }

    .progress-track {
      height: 6px;
      width: 100%;
      background: var(--ot-surface-variant);
      border-radius: 9999px;
      overflow: hidden;
      cursor: pointer;
      position: relative;
    }

    .progress-fill {
      position: absolute;
      top: 0;
      left: 0;
      height: 100%;
      background: var(--ot-primary);
      border-radius: 9999px;
      transition: width 0.1s linear;
    }

    .duration-text {
      font-size: 12px;
      color: var(--ot-on-surface-variant);
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }

    .info-notice {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      background: var(--ot-surface-container-low);
      border: 1px solid rgba(39, 39, 42, 0.5);
      border-radius: 8px;
      padding: 12px;
    }

    .info-icon {
      color: var(--ot-primary);
      font-size: 20px;
      width: 20px;
      height: 20px;
      margin-top: 2px;
      flex-shrink: 0;
    }

    .info-notice p {
      margin: 0;
      font-size: 14px;
      color: var(--ot-on-surface-variant);
      line-height: 1.5;
    }

    .full-width {
      width: 100%;
    }

    .optional-label {
      font-weight: 400;
      opacity: 0.7;
    }

    .project-row {
      display: flex;
      align-items: center;
    }

    .add-project-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
    }

    .review-actions {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: 16px;
      border-top: 1px solid var(--ot-outline-variant);
      padding-top: 16px;
    }

    .record-again-btn {
      width: 100%;
      border: 1px solid var(--ot-outline-variant) !important;
      color: var(--ot-on-surface) !important;
      border-radius: 8px !important;
    }

    .review-bottom-row {
      display: flex;
      gap: 12px;
    }

    .save-btn {
      flex: 2;
      border-radius: 8px !important;
    }
  `],
})
export class AudioRecordingModalComponent implements OnInit, OnDestroy {
  private readonly dialogRef = inject(MatDialogRef<AudioRecordingModalComponent>);

  readonly state = signal<RecordingState>('recording');
  readonly elapsedSeconds = signal(0);
  readonly isPlaying = signal(false);
  readonly playbackProgress = signal(0);
  readonly currentTimeSecs = signal(0);
  readonly audioDurationSecs = signal(0);

  noteTitle = '';
  selectedProjectId = '';

  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private audioBlob: Blob | null = null;
  private audioUrl: string | null = null;
  private audioElement: HTMLAudioElement | null = null;
  private timerInterval: ReturnType<typeof setInterval> | null = null;
  private progressInterval: ReturnType<typeof setInterval> | null = null;
  private stream: MediaStream | null = null;

  readonly waveformBars = [
    { delay: '0.1s', baseHeight: 20 },
    { delay: '0.3s', baseHeight: 35 },
    { delay: '0.2s', baseHeight: 15 },
    { delay: '0.5s', baseHeight: 40 },
    { delay: '0.1s', baseHeight: 25 },
    { delay: '0.4s', baseHeight: 10 },
    { delay: '0.2s', baseHeight: 30 },
    { delay: '0.6s', baseHeight: 15 },
    { delay: '0.3s', baseHeight: 35 },
    { delay: '0.1s', baseHeight: 20 },
  ];

  elapsedDisplay(): string {
    const secs = this.elapsedSeconds();
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  currentTimeDisplay(): string {
    const secs = Math.floor(this.currentTimeSecs());
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  durationDisplay(): string {
    const raw = this.audioDurationSecs();
    // webm from MediaRecorder often reports Infinity — fall back to elapsed recording time
    const secs = Math.floor(isFinite(raw) && raw > 0 ? raw : this.elapsedSeconds());
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  async ngOnInit(): Promise<void> {
    await this.startRecording();
  }

  ngOnDestroy(): void {
    this.cleanupRecording();
    this.cleanupAudio();
    if (this.audioUrl) {
      URL.revokeObjectURL(this.audioUrl);
    }
  }

  private async startRecording(): Promise<void> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaRecorder = new MediaRecorder(this.stream);
      this.audioChunks = [];

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.mediaRecorder.start(100);

      this.elapsedSeconds.set(0);
      this.timerInterval = setInterval(() => {
        this.elapsedSeconds.update((s) => s + 1);
      }, 1000);
    } catch (err) {
      console.error('[AudioRecording] Microphone access denied:', err);
      this.dialogRef.close(null);
    }
  }

  stopRecording(): void {
    if (!this.mediaRecorder) return;

    this.mediaRecorder.onstop = () => {
      this.audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
      this.audioUrl = URL.createObjectURL(this.audioBlob);
      this.setupAudioElement();
      this.state.set('review');
    };

    this.mediaRecorder.stop();
    this.cleanupRecording();
  }

  private setupAudioElement(): void {
    if (!this.audioUrl) return;
    this.audioElement = new Audio(this.audioUrl);
    this.audioElement.onloadedmetadata = () => {
      const d = this.audioElement?.duration ?? 0;
      if (isFinite(d) && d > 0) this.audioDurationSecs.set(d);
    };
    this.audioElement.ontimeupdate = () => {
      const current = this.audioElement?.currentTime ?? 0;
      const duration = this.audioElement?.duration ?? 0;
      this.currentTimeSecs.set(current);
      this.playbackProgress.set(duration > 0 ? (current / duration) * 100 : 0);
    };
    this.audioElement.onended = () => {
      this.isPlaying.set(false);
      this.playbackProgress.set(0);
      this.currentTimeSecs.set(0);
      if (this.audioElement) this.audioElement.currentTime = 0;
    };
  }

  togglePlayback(): void {
    if (!this.audioElement) return;
    if (this.isPlaying()) {
      this.audioElement.pause();
      this.isPlaying.set(false);
    } else {
      this.audioElement.play();
      this.isPlaying.set(true);
    }
  }

  seekAudio(event: MouseEvent): void {
    if (!this.audioElement) return;
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    this.audioElement.currentTime = ratio * (this.audioElement.duration || 0);
  }

  recordAgain(): void {
    this.cleanupAudio();
    if (this.audioUrl) {
      URL.revokeObjectURL(this.audioUrl);
      this.audioUrl = null;
    }
    this.audioBlob = null;
    this.noteTitle = '';
    this.elapsedSeconds.set(0);
    this.state.set('recording');
    void this.startRecording();
  }

  saveNote(): void {
    if (!this.audioBlob) return;
    const result: AudioRecordingResult = {
      title: this.noteTitle.trim() || undefined,
      audioBlob: this.audioBlob,
      projectId: this.selectedProjectId || undefined,
      durationSeconds: this.elapsedSeconds(),
    };
    this.dialogRef.close(result);
  }

  cancel(): void {
    this.dialogRef.close(null);
  }

  private cleanupRecording(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
  }

  private cleanupAudio(): void {
    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement = null;
    }
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
      this.progressInterval = null;
    }
    this.isPlaying.set(false);
    this.playbackProgress.set(0);
    this.currentTimeSecs.set(0);
    this.audioDurationSecs.set(0);
  }
}
