import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  signal,
} from '@angular/core';

@Component({
  selector: 'app-pwa-install',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  template: `
    @if (showBanner()) {
      <div class="pwa-banner">
        <span class="material-symbols-outlined" style="font-size:18px;color:var(--accent);flex-shrink:0">install_mobile</span>
        <span style="flex:1;font-size:13px">Install Overthinking to use it offline</span>
        <button class="btn btn-primary btn-sm" (click)="install()">Install</button>
        <button class="btn btn-ghost btn-icon btn-xs" aria-label="Dismiss" (click)="dismiss()">
          <span class="material-symbols-outlined" style="font-size:16px">close</span>
        </button>
      </div>
    }
  `,
  styles: [`
    .pwa-banner {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 14px;
      background: color-mix(in oklch, var(--accent) 6%, var(--surface));
      border-bottom: 1px solid color-mix(in oklch, var(--accent) 20%, transparent);
    }
  `],
})
export class PwaInstallComponent implements OnInit {
  readonly showBanner = signal(false);
  private deferredPrompt: BeforeInstallPromptEvent | null = null;

  ngOnInit(): void {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e as BeforeInstallPromptEvent;
      if (!localStorage.getItem('pwa_dismissed')) {
        this.showBanner.set(true);
      }
    });
  }

  async install(): Promise<void> {
    if (!this.deferredPrompt) return;
    this.deferredPrompt.prompt();
    await this.deferredPrompt.userChoice;
    this.deferredPrompt = null;
    this.showBanner.set(false);
  }

  dismiss(): void {
    localStorage.setItem('pwa_dismissed', '1');
    this.showBanner.set(false);
  }
}

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
