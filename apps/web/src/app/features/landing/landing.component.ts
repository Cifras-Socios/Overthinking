import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-landing',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule],
  template: `
    <!-- Top Navigation Bar -->
    <header class="landing-nav">
      <div class="nav-brand">
        <mat-icon>psychology</mat-icon>
        <span class="brand-text">Overthinking</span>
      </div>
      <div class="nav-actions">
        <a routerLink="/auth/register" class="nav-register-btn">Create account</a>
      </div>
    </header>

    <main class="landing-main">
      <!-- Hero Section -->
      <section class="hero-section">
        <div class="hero-grid"></div>
        <div class="hero-fade"></div>
        <div class="hero-content">
          <!-- Beta Badge -->
          <div class="beta-badge">
            <span class="beta-dot"></span>
            Now in public beta
          </div>

          <!-- Headline -->
          <h1 class="hero-headline">
            Your external brain for <span class="accent-text">thoughts</span>, tasks, projects, and visual ideas.
          </h1>

          <!-- Subtitle -->
          <p class="hero-subtitle">
            Capture first. Organize later.
          </p>

          <!-- CTA Buttons -->
          <div class="hero-ctas">
            <a mat-flat-button routerLink="/auth/register" color="primary" class="cta-primary">
              Create account
            </a>
            <a mat-stroked-button routerLink="/auth/login" class="cta-secondary">Login</a>
          </div>
        </div>
      </section>

      <!-- Features Grid -->
      <section class="features-section">
        <div class="features-grid">
          <!-- Card 1: Quick capture -->
          <div class="feature-card">
            <div class="feature-icon feature-icon--amber">
              <mat-icon>mic</mat-icon>
            </div>
            <div>
              <h3 class="feature-title">Quick capture</h3>
              <p class="feature-desc">Text and audio.</p>
            </div>
          </div>

          <!-- Card 2: Global Kanban -->
          <div class="feature-card">
            <div class="feature-icon feature-icon--primary">
              <mat-icon>view_kanban</mat-icon>
            </div>
            <div>
              <h3 class="feature-title">Global Kanban</h3>
              <p class="feature-desc">Tasks anywhere.</p>
            </div>
          </div>

          <!-- Card 3: Visual canvas -->
          <div class="feature-card">
            <div class="feature-icon feature-icon--teal">
              <mat-icon>brush</mat-icon>
            </div>
            <div>
              <h3 class="feature-title">Visual canvas</h3>
              <p class="feature-desc">Draw your ideas.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Offline Section -->
      <section class="offline-section">
        <div class="offline-glow"></div>
        <div class="offline-content">
          <mat-icon class="offline-icon">wifi_off</mat-icon>
          <h2 class="offline-heading">Use it even without internet.</h2>
          <p class="offline-text">
            Your thoughts are saved locally and synced when possible.
          </p>
          <div class="offline-stats">
            <div class="stat-badge">
              <mat-icon>sync</mat-icon>
              Local-first architecture
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- Footer -->
    <footer class="landing-footer">
      <div class="footer-content">
        <div class="footer-brand">
          <span class="footer-brand-name">Overthinking</span>
          <span class="footer-copy">© 2026 Overthinking. Built for focus.</span>
        </div>
        <nav class="footer-links">
          <a href="#" class="footer-link">Privacy</a>
          <span class="footer-sep">·</span>
          <a href="#" class="footer-link">Terms</a>
          <span class="footer-sep">·</span>
          <a href="#" class="footer-link">Changelog</a>
          <span class="footer-sep">·</span>
          <a href="#" class="footer-link">GitHub</a>
        </nav>
      </div>
    </footer>
  `,
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      background-color: var(--ot-background);
      color: var(--ot-on-background);
      font-family: var(--ot-font);
    }

    /* ===== NAV ===== */
    .landing-nav {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 50;
      height: 64px;
      background-color: var(--ot-background);
      border-bottom: 1px solid var(--ot-outline-variant);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px;
    }

    .nav-brand {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--ot-primary);
    }

    .nav-brand mat-icon {
      font-size: 22px;
      width: 22px;
      height: 22px;
    }

    .brand-text {
      font-size: 18px;
      font-weight: 700;
      letter-spacing: 0;
      color: var(--ot-on-background);
    }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .nav-register-btn {
      color: var(--ot-primary);
      font-weight: 600;
      text-decoration: none;
      transition: color 0.2s, transform 0.2s;
    }

    .nav-register-btn:hover {
      color: var(--ot-primary-fixed-dim);
    }

    /* ===== MAIN ===== */
    .landing-main {
      flex: 1;
      padding-top: 64px;
    }

    /* ===== HERO ===== */
    .hero-section {
      position: relative;
      padding: 96px 24px 128px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      min-height: 707px;
      overflow: hidden;
    }

    .hero-grid {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(to right, rgba(39, 39, 42, 0.4) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(39, 39, 42, 0.4) 1px, transparent 1px);
      background-size: 40px 40px;
      opacity: 0.5;
      pointer-events: none;
    }

    .hero-fade {
      position: absolute;
      inset: 0;
      background: linear-gradient(to bottom, transparent, var(--ot-background));
      pointer-events: none;
    }

    .hero-content {
      position: relative;
      z-index: 10;
      max-width: 800px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
    }

    .beta-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      border-radius: 9999px;
      border: 1px solid var(--ot-outline-variant);
      background-color: var(--ot-surface-container);
      font-size: 13px;
      font-weight: 500;
      color: var(--ot-secondary);
      letter-spacing: 0;
    }

    .beta-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background-color: var(--ot-primary);
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }

    .hero-headline {
      font-size: clamp(40px, 7vw, 72px);
      font-weight: 700;
      line-height: 1.05;
      letter-spacing: 0;
      color: var(--ot-on-background);
      margin: 0;
    }

    .accent-text {
      color: var(--ot-primary);
    }

    .hero-subtitle {
      font-size: clamp(16px, 2.5vw, 22px);
      font-weight: 300;
      color: var(--ot-secondary);
      max-width: 520px;
      margin: 0;
      line-height: 1.5;
    }

    .hero-ctas {
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: center;
      gap: 16px;
      padding-top: 16px;
      flex-wrap: wrap;
    }

    .cta-primary {
      font-size: 16px !important;
      font-weight: 700 !important;
      padding: 12px 32px !important;
      height: auto !important;
      line-height: 1.4 !important;
    }

    .cta-secondary {
      font-size: 16px !important;
      font-weight: 500 !important;
      padding: 12px 32px !important;
      height: auto !important;
      line-height: 1.4 !important;
      border-color: rgba(255, 255, 255, 0.15) !important;
      color: var(--ot-on-background) !important;
    }

    /* ===== FEATURES ===== */
    .features-section {
      padding: 96px 24px;
      background-color: var(--ot-surface-container-lowest);
    }

    .features-grid {
      max-width: 1100px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
    }

    @media (max-width: 768px) {
      .hero-section {
        min-height: min(560px, calc(100svh - 160px));
        padding: 64px 24px 72px;
      }

      .hero-content {
        gap: 20px;
      }

      .features-section {
        padding: 48px 24px 72px;
      }

      .features-grid {
        grid-template-columns: 1fr;
      }
    }

    .feature-card {
      background-color: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 12px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 20px;
      transition: border-color 0.2s, background-color 0.2s;
    }

    .feature-card:hover {
      border-color: var(--ot-outline);
      background-color: var(--ot-surface-container-high);
    }

    .feature-icon {
      width: 48px;
      height: 48px;
      border-radius: 10px;
      border: 1px solid var(--ot-outline-variant);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.3s;
    }

    .feature-card:hover .feature-icon {
      transform: scale(1.1);
    }

    .feature-icon mat-icon {
      font-size: 22px;
      width: 22px;
      height: 22px;
    }

    .feature-icon--amber,
    .feature-icon--primary,
    .feature-icon--teal {
      background-color: var(--ot-surface-container-highest);
    }
    .feature-icon--amber mat-icon,
    .feature-icon--primary mat-icon,
    .feature-icon--teal mat-icon { color: var(--ot-primary); }

    .feature-title {
      font-size: 18px;
      font-weight: 700;
      color: var(--ot-on-background);
      margin: 0 0 8px 0;
      letter-spacing: 0;
    }

    .feature-desc {
      font-size: 14px;
      color: var(--ot-secondary);
      margin: 0;
      line-height: 1.6;
    }

    /* ===== OFFLINE ===== */
    .offline-section {
      position: relative;
      padding: 128px 24px;
      border-top: 1px solid var(--ot-outline-variant);
      overflow: hidden;
      text-align: center;
    }

    .offline-glow {
      position: absolute;
      right: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 600px;
      height: 600px;
      background: rgba(167, 139, 250, 0.05);
      border-radius: 50%;
      filter: blur(100px);
      pointer-events: none;
    }

    .offline-content {
      position: relative;
      z-index: 10;
      max-width: 700px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
    }

    .offline-icon {
      font-size: 48px !important;
      width: 48px !important;
      height: 48px !important;
      color: var(--ot-secondary);
    }

    .offline-heading {
      font-size: clamp(28px, 5vw, 48px);
      font-weight: 700;
      letter-spacing: 0;
      color: var(--ot-on-background);
      margin: 0;
    }

    .offline-text {
      font-size: 18px;
      font-weight: 300;
      color: var(--ot-secondary);
      max-width: 520px;
      margin: 0;
      line-height: 1.6;
    }

    .offline-stats {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16px;
      flex-wrap: wrap;
      padding-top: 8px;
    }

    .stat-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 20px;
      border-radius: 8px;
      border: 1px solid var(--ot-outline-variant);
      background-color: var(--ot-surface-container-lowest);
      font-size: 13px;
      font-weight: 500;
      color: var(--ot-secondary);
      font-family: monospace;
    }

    .stat-badge mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      color: var(--ot-tertiary);
    }

    /* ===== FOOTER ===== */
    .landing-footer {
      background-color: var(--ot-surface-container-lowest);
      border-top: 1px solid var(--ot-outline-variant);
      padding: 48px 32px;
    }

    .footer-content {
      max-width: 1100px;
      margin: 0 auto;
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
    }

    .footer-brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .footer-brand-name {
      font-size: 16px;
      font-weight: 700;
      letter-spacing: 0;
      color: var(--ot-on-background);
    }

    .footer-copy {
      font-size: 13px;
      color: var(--ot-secondary);
    }

    .footer-links {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .footer-link {
      font-size: 13px;
      color: var(--ot-secondary);
      text-decoration: none;
      transition: color 0.2s;
    }

    .footer-link:hover {
      color: var(--ot-tertiary);
      text-decoration: underline;
    }

    .footer-sep {
      color: var(--ot-outline);
      font-size: 13px;
    }
  `],
})
export class LandingComponent {}
