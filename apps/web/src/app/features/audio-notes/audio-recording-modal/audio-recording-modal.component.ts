import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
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
  imports: [FormsModule],
  template: `
    <div class="dialog-wrap">
      @if (state() === 'recording') {
        <div class="state-panel">
          <div class="dialog-head">
            <span class="dialog-title">Record Note</span>
            <button class="btn btn-ghost btn-icon btn-sm" (click)="cancel()">
              <span class="material-symbols-outlined" style="font-size:18px">close</span>
            </button>
          </div>

          <div class="recording-body">
            <div class="timer-big">{{ elapsedDisplay() }}</div>

            <div class="waveform">
              @for (bar of waveformBars; track bar.delay) {
                <div class="wave-bar" [style.animation-delay]="bar.delay" [style.--base]="bar.baseHeight + 'px'"></div>
              }
            </div>

            <div class="status-row">
              <span class="material-symbols-outlined" style="font-size:16px;color:var(--green)">cloud_done</span>
              <span>Saved locally while recording</span>
            </div>
          </div>

          <div class="recording-actions">
            <button class="btn btn-ghost" style="flex:1" (click)="cancel()">Cancel</button>
            <button class="btn stop-btn" style="flex:1" (click)="stopRecording()">
              <span class="material-symbols-outlined" style="font-size:18px">stop_circle</span>
              Stop
            </button>
          </div>
        </div>
      }

      @if (state() === 'review') {
        <div class="state-panel">
          <div class="dialog-head">
            <span class="dialog-title">Review Note</span>
            <button class="btn btn-ghost btn-icon btn-sm" (click)="cancel()">
              <span class="material-symbols-outlined" style="font-size:18px">close</span>
            </button>
          </div>

          <div class="review-body">
            <div class="audio-player">
              <button class="btn btn-icon play-btn" (click)="togglePlayback()">
                <span class="material-symbols-outlined" style="font-size:20px">{{ isPlaying() ? 'pause' : 'play_arrow' }}</span>
              </button>
              <div class="progress-track" (click)="seekAudio($event)">
                <div class="progress-fill" [style.width.%]="playbackProgress()"></div>
              </div>
              <span class="duration-txt">{{ currentTimeDisplay() }} / {{ durationDisplay() }}</span>
            </div>

            <div class="info-notice">
              <span class="material-symbols-outlined" style="font-size:18px;color:var(--accent);flex-shrink:0">info</span>
              <span>This audio will be transcribed when online.</span>
            </div>

            <div class="field">
              <label class="field-label">Title <span style="opacity:0.5;font-weight:400">(optional)</span></label>
              <input class="input" [(ngModel)]="noteTitle" placeholder="e.g., Morning thoughts…" />
            </div>
          </div>

          <div class="review-actions">
            <button class="btn btn-secondary" style="width:100%" (click)="recordAgain()">
              <span class="material-symbols-outlined" style="font-size:16px">mic</span>
              Record again
            </button>
            <div class="review-row">
              <button class="btn btn-ghost" style="flex:1" (click)="cancel()">Cancel</button>
              <button class="btn btn-primary" style="flex:2" (click)="saveNote()">Save note</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .dialog-wrap {
      width: 100%;
      max-width: 480px;
      min-height: 480px;
      background: var(--surface);
      color: var(--text);
      display: flex;
      flex-direction: column;
      border-radius: var(--r-lg);
      overflow: hidden;
    }

    .state-panel {
      display: flex;
      flex-direction: column;
      flex: 1;
      padding: 20px;
      gap: 20px;
    }

    .dialog-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .dialog-title {
      font-size: 16px;
      font-weight: 700;
      color: var(--text);
    }

    .recording-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 36px;
    }

    .timer-big {
      font-size: 60px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--text);
      letter-spacing: -2px;
    }

    .waveform {
      display: flex;
      align-items: center;
      gap: 4px;
      height: 48px;
    }

    .wave-bar {
      width: 4px;
      background: var(--accent);
      border-radius: 999px;
      animation: wave 1s infinite alternate ease-in-out;
      height: var(--base, 20px);
    }

    @keyframes wave {
      0%   { height: 6px; }
      100% { height: var(--base, 40px); }
    }

    .status-row {
      display: flex;
      align-items: center;
      gap: 7px;
      font-size: 13px;
      color: var(--text-3);
    }

    .recording-actions {
      display: flex;
      gap: 12px;
    }

    .stop-btn {
      background: color-mix(in oklch, var(--red) 10%, transparent);
      color: var(--red);
      border: 1px solid color-mix(in oklch, var(--red) 25%, transparent);
      border-radius: var(--r-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 8px 16px;
      font-family: inherit;
      font-size: 13.5px;
      font-weight: 500;
      cursor: pointer;
      transition: background var(--t);

      &:hover { background: color-mix(in oklch, var(--red) 16%, transparent); }
    }

    .review-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 16px;
      overflow-y: auto;
    }

    .audio-player {
      display: flex;
      align-items: center;
      gap: 12px;
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: var(--r-md);
      padding: 12px 14px;
    }

    .play-btn {
      background: var(--accent) !important;
      color: var(--text-inv) !important;
      width: 38px !important;
      height: 38px !important;
      border-radius: 50% !important;
      flex-shrink: 0;
    }

    .progress-track {
      flex: 1;
      height: 5px;
      background: var(--border-2);
      border-radius: 3px;
      cursor: pointer;
      position: relative;
      overflow: hidden;
    }

    .progress-fill {
      position: absolute;
      top: 0; left: 0;
      height: 100%;
      background: var(--accent);
      border-radius: 3px;
      transition: width 0.1s linear;
    }

    .duration-txt {
      font-size: 11.5px;
      color: var(--text-3);
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }

    .info-notice {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      background: color-mix(in oklch, var(--accent) 6%, transparent);
      border: 1px solid color-mix(in oklch, var(--accent) 18%, transparent);
      border-radius: var(--r-sm);
      padding: 10px 12px;
      font-size: 13px;
      color: var(--text-3);
      line-height: 1.5;
    }

    .review-actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
      border-top: 1px solid var(--border);
      padding-top: 16px;
    }

    .review-row {
      display: flex;
      gap: 10px;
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
  private stream: MediaStream | null = null;

  readonly waveformBars = [
    { delay: '0.1s', baseHeight: 20 }, { delay: '0.3s', baseHeight: 35 },
    { delay: '0.2s', baseHeight: 15 }, { delay: '0.5s', baseHeight: 40 },
    { delay: '0.1s', baseHeight: 25 }, { delay: '0.4s', baseHeight: 10 },
    { delay: '0.2s', baseHeight: 30 }, { delay: '0.6s', baseHeight: 15 },
    { delay: '0.3s', baseHeight: 35 }, { delay: '0.1s', baseHeight: 20 },
  ];

  elapsedDisplay(): string {
    const s = this.elapsedSeconds();
    return `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
  }

  currentTimeDisplay(): string {
    const s = Math.floor(this.currentTimeSecs());
    return `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
  }

  durationDisplay(): string {
    const raw = this.audioDurationSecs();
    const s = Math.floor(isFinite(raw) && raw > 0 ? raw : this.elapsedSeconds());
    return `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
  }

  async ngOnInit(): Promise<void> { await this.startRecording(); }

  ngOnDestroy(): void {
    this.cleanupRecording();
    this.cleanupAudio();
    if (this.audioUrl) URL.revokeObjectURL(this.audioUrl);
  }

  private async startRecording(): Promise<void> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaRecorder = new MediaRecorder(this.stream);
      this.audioChunks = [];
      this.mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) this.audioChunks.push(e.data); };
      this.mediaRecorder.start(100);
      this.elapsedSeconds.set(0);
      this.timerInterval = setInterval(() => this.elapsedSeconds.update(s => s + 1), 1000);
    } catch {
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
    if (this.isPlaying()) { this.audioElement.pause(); this.isPlaying.set(false); }
    else { this.audioElement.play(); this.isPlaying.set(true); }
  }

  seekAudio(event: MouseEvent): void {
    if (!this.audioElement) return;
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.audioElement.currentTime = ((event.clientX - rect.left) / rect.width) * (this.audioElement.duration || 0);
  }

  recordAgain(): void {
    this.cleanupAudio();
    if (this.audioUrl) { URL.revokeObjectURL(this.audioUrl); this.audioUrl = null; }
    this.audioBlob = null;
    this.noteTitle = '';
    this.elapsedSeconds.set(0);
    this.state.set('recording');
    void this.startRecording();
  }

  saveNote(): void {
    if (!this.audioBlob) return;
    this.dialogRef.close({
      title: this.noteTitle.trim() || undefined,
      audioBlob: this.audioBlob,
      projectId: this.selectedProjectId || undefined,
      durationSeconds: this.elapsedSeconds(),
    } satisfies AudioRecordingResult);
  }

  cancel(): void { this.dialogRef.close(null); }

  private cleanupRecording(): void {
    if (this.timerInterval) { clearInterval(this.timerInterval); this.timerInterval = null; }
    if (this.stream) { this.stream.getTracks().forEach(t => t.stop()); this.stream = null; }
  }

  private cleanupAudio(): void {
    if (this.audioElement) { this.audioElement.pause(); this.audioElement = null; }
    this.isPlaying.set(false);
    this.playbackProgress.set(0);
    this.currentTimeSecs.set(0);
    this.audioDurationSecs.set(0);
  }
}
