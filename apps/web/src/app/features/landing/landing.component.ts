import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterModule],
  template: `
    <!-- Top Navigation Bar -->
    <header class="landing-nav">
      <div class="nav-brand">
        <span class="material-symbols-outlined" style="font-size:22px">psychology</span>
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
            <a routerLink="/auth/register" class="cta-primary">Create account</a>
            <a routerLink="/auth/login" class="cta-secondary">Login</a>
          </div>
        </div>
      </section>

      <!-- Features Grid -->
      <section class="features-section">
        <div class="features-grid">
          <!-- Card 1: Quick capture -->
          <div class="feature-card">
            <div class="feature-icon feature-icon--amber">
              <span class="material-symbols-outlined" style="font-size:22px">mic</span>
            </div>
            <div>
              <h3 class="feature-title">Quick capture</h3>
              <p class="feature-desc">Text and audio.</p>
            </div>
          </div>

          <!-- Card 2: Global Kanban -->
          <div class="feature-card">
            <div class="feature-icon feature-icon--primary">
              <span class="material-symbols-outlined" style="font-size:22px">view_kanban</span>
            </div>
            <div>
              <h3 class="feature-title">Global Kanban</h3>
              <p class="feature-desc">Tasks anywhere.</p>
            </div>
          </div>

          <!-- Card 3: Visual canvas -->
          <div class="feature-card">
            <div class="feature-icon feature-icon--teal">
              <span class="material-symbols-outlined" style="font-size:22px">brush</span>
            </div>
            <div>
              <h3 class="feature-title">Visual canvas</h3>
              <p class="feature-desc">Draw your ideas.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Pricing Section -->
      <section class="pricing-section">
        <div class="pricing-inner">
          <div class="pricing-header">
            <div class="section-eyebrow">Pricing</div>
            <h2 class="section-heading">Simple, honest pricing</h2>
            <p class="section-sub">Start free. Upgrade when your brain needs more space.</p>
          </div>

          <div class="pricing-grid">
            <!-- Free -->
            <div class="plan-card">
              <div class="plan-header">
                <div class="plan-name">Free</div>
                <div class="plan-price">
                  <span class="plan-amount">R$0</span>
                  <span class="plan-period">forever</span>
                </div>
                <div class="plan-tagline">Everything you need to get thinking — stored on your device.</div>
              </div>
              <ul class="plan-features">
                <li class="feature-item feature-ok">
                  <span class="material-symbols-outlined fi-icon">check</span>
                  Inbox notes — unlimited, local
                </li>
                <li class="feature-item feature-ok">
                  <span class="material-symbols-outlined fi-icon">check</span>
                  Up to 25 active tasks
                </li>
                <li class="feature-item feature-ok">
                  <span class="material-symbols-outlined fi-icon">check</span>
                  1 project
                </li>
                <li class="feature-item feature-ok">
                  <span class="material-symbols-outlined fi-icon">check</span>
                  1 canvas board
                </li>
                <li class="feature-item feature-ok">
                  <span class="material-symbols-outlined fi-icon">check</span>
                  Full offline support
                </li>
                <li class="feature-item feature-off">
                  <span class="material-symbols-outlined fi-icon">lock</span>
                  Cloud sync
                </li>
                <li class="feature-item feature-off">
                  <span class="material-symbols-outlined fi-icon">lock</span>
                  Audio transcription
                </li>
                <li class="feature-item feature-off">
                  <span class="material-symbols-outlined fi-icon">lock</span>
                  Export
                </li>
              </ul>
              <a routerLink="/auth/register" class="plan-cta plan-cta--ghost">Start for free</a>
            </div>

            <!-- Premium -->
            <div class="plan-card plan-card--premium">
              <div class="plan-badge">Most popular</div>
              <div class="plan-header">
                <div class="plan-name">Premium</div>
                <div class="plan-price">
                  <span class="plan-amount">R$9,90</span>
                  <span class="plan-period">/mês</span>
                </div>
                <div class="plan-tagline">For when thinking gets serious — across all your devices.</div>
              </div>
              <ul class="plan-features">
                <li class="feature-item feature-ok">
                  <span class="material-symbols-outlined fi-icon">check</span>
                  Everything in Free
                </li>
                <li class="feature-item feature-ok">
                  <span class="material-symbols-outlined fi-icon">check</span>
                  Cloud sync across devices
                </li>
                <li class="feature-item feature-ok">
                  <span class="material-symbols-outlined fi-icon">check</span>
                  Audio transcription — 60 min/mês
                </li>
                <li class="feature-item feature-ok">
                  <span class="material-symbols-outlined fi-icon">check</span>
                  Unlimited tasks, projects &amp; canvas
                </li>
                <li class="feature-item feature-ok">
                  <span class="material-symbols-outlined fi-icon">check</span>
                  Export to Markdown &amp; PDF
                </li>
                <li class="feature-item feature-ok">
                  <span class="material-symbols-outlined fi-icon">check</span>
                  Unlimited archive
                </li>
                <li class="feature-item feature-ok">
                  <span class="material-symbols-outlined fi-icon">check</span>
                  Priority support
                </li>
              </ul>
              <a routerLink="/checkout" [queryParams]="{ plan: 'premium' }" class="plan-cta plan-cta--primary">Start 7-day free trial</a>
            </div>
          </div>

          <p class="pricing-note">No credit card required for the free plan. Cancel Premium anytime.</p>
        </div>
      </section>

      <!-- Offline Section -->
      <section class="offline-section">
        <div class="offline-glow"></div>
        <div class="offline-content">
          <span class="material-symbols-outlined offline-icon">wifi_off</span>
          <h2 class="offline-heading">Use it even without internet.</h2>
          <p class="offline-text">
            Your thoughts are saved locally and synced when possible.
          </p>
          <div class="offline-stats">
            <div class="stat-badge">
              <span class="material-symbols-outlined" style="font-size:16px;color:var(--ot-tertiary)">sync</span>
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
      font-size: 16px;
      font-weight: 700;
      padding: 12px 32px;
      background: var(--ot-primary);
      color: var(--ot-on-primary);
      border-radius: 8px;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      transition: background 0.2s;

      &:hover { background: var(--ot-primary-fixed-dim); }
    }

    .cta-secondary {
      font-size: 16px;
      font-weight: 500;
      padding: 12px 32px;
      border: 1px solid rgba(255, 255, 255, 0.15);
      color: var(--ot-on-background);
      border-radius: 8px;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      transition: background 0.2s, border-color 0.2s;

      &:hover { background: rgba(255,255,255,0.05); border-color: rgba(255,255,255,0.3); }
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

    /* ===== PRICING ===== */
    .pricing-section {
      padding: 96px 24px;
      background-color: var(--ot-background);
      border-top: 1px solid var(--ot-outline-variant);
    }

    .pricing-inner {
      max-width: 860px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 56px;
    }

    .pricing-header {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      text-align: center;
    }

    .section-eyebrow {
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--ot-primary);
    }

    .section-heading {
      font-size: clamp(28px, 4vw, 42px);
      font-weight: 700;
      letter-spacing: 0;
      color: var(--ot-on-background);
      margin: 0;
    }

    .section-sub {
      font-size: 17px;
      color: var(--ot-secondary);
      margin: 0;
      line-height: 1.6;
    }

    .pricing-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      width: 100%;
    }

    .plan-card {
      position: relative;
      background-color: var(--ot-surface-container);
      border: 1px solid var(--ot-outline-variant);
      border-radius: 16px;
      padding: 32px;
      display: flex;
      flex-direction: column;
      gap: 28px;
    }

    .plan-card--premium {
      border-color: var(--ot-primary);
      box-shadow:
        0 0 0 1px oklch(from var(--accent) l c h / 0.15),
        0 8px 40px oklch(from var(--accent) l c h / 0.08);
      background-color: var(--ot-surface-container-high);
    }

    .plan-badge {
      position: absolute;
      top: -13px;
      left: 50%;
      transform: translateX(-50%);
      padding: 4px 18px;
      background: var(--ot-primary);
      color: var(--ot-on-primary);
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      white-space: nowrap;
    }

    .plan-header {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .plan-name {
      font-size: 18px;
      font-weight: 700;
      color: var(--ot-on-background);
    }

    .plan-price {
      display: flex;
      align-items: baseline;
      gap: 6px;
    }

    .plan-amount {
      font-size: 38px;
      font-weight: 700;
      color: var(--ot-on-background);
      letter-spacing: -0.02em;
    }

    .plan-period {
      font-size: 14px;
      color: var(--ot-secondary);
    }

    .plan-tagline {
      font-size: 13px;
      color: var(--ot-secondary);
      line-height: 1.5;
    }

    .plan-features {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 11px;
      flex: 1;
    }

    .feature-item {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      line-height: 1.4;
    }

    .feature-ok { color: var(--ot-on-background); }

    .feature-off {
      color: var(--ot-secondary);
      opacity: 0.5;
    }

    .fi-icon {
      font-size: 16px;
      flex-shrink: 0;
    }

    .feature-ok .fi-icon { color: var(--ot-primary); }
    .feature-off .fi-icon { color: var(--ot-secondary); }

    .plan-cta {
      display: block;
      text-align: center;
      padding: 14px 24px;
      border-radius: 8px;
      font-size: 15px;
      font-weight: 700;
      text-decoration: none;
      transition: background 0.2s, border-color 0.2s;
    }

    .plan-cta--primary {
      background: var(--ot-primary);
      color: var(--ot-on-primary);
      &:hover { background: var(--ot-primary-fixed-dim); }
    }

    .plan-cta--ghost {
      border: 1px solid var(--ot-outline-variant);
      color: var(--ot-on-background);
      background: transparent;
      &:hover { background: var(--ot-surface-container-high); border-color: var(--ot-outline); }
    }

    .pricing-note {
      font-size: 13px;
      color: var(--ot-secondary);
      opacity: 0.7;
      text-align: center;
      margin: -24px 0 0;
    }

    @media (max-width: 640px) {
      .pricing-section { padding: 64px 24px; }
      .pricing-grid { grid-template-columns: 1fr; }
      .plan-card--premium { margin-top: 16px; }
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
      font-size: 48px;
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
