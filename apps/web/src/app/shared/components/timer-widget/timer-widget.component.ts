import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  computed,
  signal,
} from '@angular/core';

type TimerMode = 'work' | 'short' | 'long';

const MODE_DURATIONS: Record<TimerMode, number> = {
  work: 25 * 60,
  short: 5 * 60,
  long: 15 * 60,
};

const MODE_LABELS: Record<TimerMode, string> = {
  work: 'Focus',
  short: 'Short Break',
  long: 'Long Break',
};

@Component({
  selector: 'app-timer-widget',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  template: `
    @if (!hidden()) {
      <div class="timer-pip" [class.expanded]="expanded()">
        @if (!expanded()) {
          <!-- Minimized pill -->
          <button class="pip-pill" (click)="expand()">
            <span class="material-symbols-outlined pip-icon" [class.running]="running()">timer</span>
            <span class="pip-time">{{ displayTime() }}</span>
            @if (running()) {
              <span class="pip-dot"></span>
            }
          </button>
        } @else {
          <!-- Expanded card -->
          <div class="timer-card">
            <div class="timer-card-head">
              <div class="mode-chips">
                <button class="mode-chip" [class.active]="mode() === 'work'"  (click)="setMode('work')">Focus</button>
                <button class="mode-chip" [class.active]="mode() === 'short'" (click)="setMode('short')">Short</button>
                <button class="mode-chip" [class.active]="mode() === 'long'"  (click)="setMode('long')">Long</button>
              </div>
              <button class="close-btn btn btn-ghost btn-icon btn-xs" (click)="collapse()">
                <span class="material-symbols-outlined" style="font-size:14px">expand_more</span>
              </button>
            </div>

            <div class="timer-display">{{ displayTime() }}</div>
            <div class="mode-label">{{ modeLabel() }}</div>

            @if (sessions() > 0) {
              <div class="sessions-row">
                @for (i of sessionDots(); track i) {
                  <span class="session-dot" [class.done]="i < sessions()"></span>
                }
              </div>
            }

            <div class="timer-controls">
              <button class="btn btn-ghost btn-icon" (click)="reset()" title="Reset">
                <span class="material-symbols-outlined" style="font-size:18px">restart_alt</span>
              </button>
              <button class="btn btn-primary timer-play-btn" (click)="toggle()">
                <span class="material-symbols-outlined" style="font-size:22px">{{ running() ? 'pause' : 'play_arrow' }}</span>
              </button>
              <button class="btn btn-ghost btn-icon" (click)="next()" title="Skip">
                <span class="material-symbols-outlined" style="font-size:18px">skip_next</span>
              </button>
            </div>

            <button class="hide-btn btn btn-ghost btn-xs" (click)="hide()">Hide timer</button>
          </div>
        }
      </div>
    } @else {
      <!-- Restore button (when hidden) -->
      <button class="pip-restore" (click)="unhide()">
        <span class="material-symbols-outlined" style="font-size:16px">timer</span>
      </button>
    }
  `,
  styles: [`
    :host {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 300;
    }

    .timer-pip {
      animation: fade-up 0.2s ease;
    }

    /* Minimized pill */
    .pip-pill {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 14px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 999px;
      box-shadow: var(--sh-md);
      cursor: pointer;
      font-family: inherit;
      font-size: 13.5px;
      font-weight: 600;
      color: var(--text);
      transition: box-shadow var(--t), background var(--t);
      font-variant-numeric: tabular-nums;

      &:hover { background: var(--surface-2); box-shadow: var(--sh-lg); }
    }

    .pip-icon {
      font-size: 16px;
      color: var(--text-3);
      transition: color var(--t);
    }

    .pip-icon.running { color: var(--accent); }

    .pip-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--green);
      animation: pulse 1.5s ease-in-out infinite;
    }

    .pip-time { font-variant-numeric: tabular-nums; }

    /* Expanded card */
    .timer-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--r-lg);
      box-shadow: var(--sh-xl);
      width: 240px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      animation: slide-up 0.15s ease;
    }

    .timer-card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
    }

    .mode-chips {
      display: flex;
      gap: 4px;
    }

    .mode-chip {
      padding: 3px 8px;
      border-radius: 999px;
      background: none;
      border: 1px solid var(--border);
      font-family: inherit;
      font-size: 11px;
      font-weight: 500;
      color: var(--text-3);
      cursor: pointer;
      transition: background var(--t), color var(--t), border-color var(--t);

      &:hover { background: var(--surface-2); color: var(--text); }
      &.active { background: color-mix(in oklch, var(--accent) 12%, transparent); color: var(--accent); border-color: color-mix(in oklch, var(--accent) 30%, transparent); }
    }

    .close-btn { flex-shrink: 0; }

    .timer-display {
      font-size: 44px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: var(--text);
      line-height: 1;
      letter-spacing: -1px;
    }

    .mode-label {
      font-size: 12px;
      color: var(--text-3);
      font-weight: 500;
    }

    .sessions-row {
      display: flex;
      gap: 5px;
      align-items: center;
    }

    .session-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--border-2);
      transition: background var(--t);

      &.done { background: var(--accent); }
    }

    .timer-controls {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 4px;
    }

    .timer-play-btn {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      padding: 0;
      justify-content: center;
    }

    .hide-btn {
      font-size: 11px;
      color: var(--text-3);
      margin-top: 2px;
    }

    /* Restore floating button (when hidden) */
    .pip-restore {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--surface);
      border: 1px solid var(--border);
      box-shadow: var(--sh-sm);
      cursor: pointer;
      color: var(--text-3);
      opacity: 0.6;
      transition: opacity var(--t), box-shadow var(--t);

      &:hover { opacity: 1; box-shadow: var(--sh-md); }
    }
  `],
})
export class TimerWidgetComponent implements OnDestroy {
  readonly mode = signal<TimerMode>('work');
  readonly timeLeft = signal(MODE_DURATIONS['work']);
  readonly running = signal(false);
  readonly sessions = signal(0);
  readonly expanded = signal(false);
  readonly hidden = signal(false);

  private intervalId: ReturnType<typeof setInterval> | null = null;

  readonly displayTime = computed(() => {
    const s = this.timeLeft();
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  });

  readonly modeLabel = computed(() => MODE_LABELS[this.mode()]);

  readonly sessionDots = computed(() => Array.from({ length: 4 }, (_, i) => i));

  toggle(): void {
    if (this.running()) { this.pause(); }
    else { this.start(); }
  }

  start(): void {
    if (this.intervalId) return;
    this.running.set(true);
    this.intervalId = setInterval(() => {
      const left = this.timeLeft() - 1;
      if (left <= 0) {
        this.timeLeft.set(0);
        this.onComplete();
      } else {
        this.timeLeft.set(left);
      }
    }, 1000);
  }

  pause(): void {
    this.running.set(false);
    if (this.intervalId) { clearInterval(this.intervalId); this.intervalId = null; }
  }

  reset(): void {
    this.pause();
    this.timeLeft.set(MODE_DURATIONS[this.mode()]);
  }

  next(): void {
    this.pause();
    const nextMode: TimerMode = this.mode() === 'work' ? 'short' : 'work';
    this.setMode(nextMode);
  }

  setMode(m: TimerMode): void {
    this.pause();
    this.mode.set(m);
    this.timeLeft.set(MODE_DURATIONS[m]);
  }

  private onComplete(): void {
    this.pause();
    if (this.mode() === 'work') {
      this.sessions.update(s => s + 1);
    }
    this.notify();
    this.next();
  }

  private notify(): void {
    const label = this.mode() === 'work' ? 'Focus session complete! Time for a break.' : 'Break over! Back to work.';
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification('Overthinking Timer', { body: label, icon: '/icons/icon-192.png' });
      } else if (Notification.permission === 'default') {
        Notification.requestPermission();
      }
    }
  }

  expand(): void { this.expanded.set(true); }
  collapse(): void { this.expanded.set(false); }
  hide(): void { this.pause(); this.hidden.set(true); }
  unhide(): void { this.hidden.set(false); }

  ngOnDestroy(): void {
    if (this.intervalId) clearInterval(this.intervalId);
  }
}
