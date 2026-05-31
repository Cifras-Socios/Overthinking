import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-pwa-install',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule],
  template: `
    @if (showBanner()) {
      <div class="pwa-banner">
        <mat-icon>install_mobile</mat-icon>
        <span>Instale o Overthinking para usar offline</span>
        <button mat-flat-button color="accent" (click)="install()">Instalar</button>
        <button mat-icon-button (click)="dismiss()">
          <mat-icon>close</mat-icon>
        </button>
      </div>
    }
  `,
  styles: [`
    .pwa-banner {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 16px;
      background: #6750a4;
      color: white;
      font-size: 14px;
    }
    .pwa-banner span { flex: 1; }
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
