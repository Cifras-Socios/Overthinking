import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminApiService, SupportTicket } from '../../core/api/admin-api.service';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <button class="btn btn-ghost btn-sm" style="margin-bottom:20px" (click)="router.navigate(['/tickets'])">
      <span class="material-symbols-outlined" style="font-size:16px">arrow_back</span>
      Back
    </button>

    @if (loading()) {
      <div style="padding:60px;text-align:center;color:var(--text-3)">
        <span class="material-symbols-outlined loading-spinner" style="font-size:28px">progress_activity</span>
      </div>
    } @else if (ticket()) {
      <div class="ticket-header card" style="padding:20px;margin-bottom:16px">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap">
          <div>
            <h1 style="font-size:18px">{{ ticket()!.title }}</h1>
            <div style="margin-top:8px;display:flex;align-items:center;gap:8px">
              <span class="badge" [class]="priorityBadge(ticket()!.priority)">{{ ticket()!.priority }}</span>
              <span class="badge" [class]="statusBadge(ticket()!.status)">{{ formatStatus(ticket()!.status) }}</span>
              <span class="text-muted" style="font-size:12px">by {{ ticket()!.user.name }} · {{ formatDate(ticket()!.createdAt) }}</span>
            </div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <select class="input" style="max-width:160px" [ngModel]="ticket()!.status" (ngModelChange)="updateStatus($event)">
              <option value="open">Open</option>
              <option value="in_progress">In progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
            <select class="input" style="max-width:140px" [ngModel]="ticket()!.priority" (ngModelChange)="updatePriority($event)">
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>
        <div class="description" style="margin-top:14px;padding-top:14px;border-top:1px solid var(--border);color:var(--text-2);font-size:13.5px;line-height:1.6">
          {{ ticket()!.description }}
        </div>
      </div>

      <div class="thread card" style="padding:20px;margin-bottom:16px">
        <h3 style="margin-bottom:16px;color:var(--text-3);font-size:11px;text-transform:uppercase;letter-spacing:0.08em">Conversation</h3>

        @if (ticket()!.responses.length === 0) {
          <p class="text-muted" style="font-size:13px">No replies yet.</p>
        }

        @for (r of ticket()!.responses; track r.id) {
          <div class="message" [class.admin-msg]="r.isAdminResponse">
            <div class="msg-meta">
              <span class="msg-author">{{ r.isAdminResponse ? 'Admin' : ticket()!.user.name }}</span>
              <span class="text-muted" style="font-size:11px">{{ formatDate(r.createdAt) }}</span>
            </div>
            <div class="msg-body">{{ r.content }}</div>
          </div>
        }
      </div>

      <div class="reply-box card" style="padding:20px">
        <h3 style="margin-bottom:12px">Reply</h3>
        <textarea
          class="input"
          style="min-height:100px;resize:vertical;font-family:inherit"
          placeholder="Write a response…"
          [(ngModel)]="replyText"
        ></textarea>
        <button class="btn btn-primary" style="margin-top:10px" [disabled]="!replyText.trim() || sending()" (click)="sendReply()">
          @if (sending()) {
            <span class="material-symbols-outlined loading-spinner" style="font-size:16px">progress_activity</span>
          }
          Send Reply
        </button>
      </div>
    }
  `,
  styles: [`
    .message {
      padding: 12px 14px;
      border-radius: var(--r-sm);
      background: var(--surface-2);
      margin-bottom: 10px;
    }
    .admin-msg { background: var(--accent-s); border-left: 3px solid var(--accent); }
    .msg-meta { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
    .msg-author { font-size: 12px; font-weight: 600; color: var(--text-2); }
    .msg-body { font-size: 13.5px; color: var(--text); line-height: 1.6; white-space: pre-wrap; }
  `],
})
export class TicketDetailComponent implements OnInit {
  private readonly api   = inject(AdminApiService);
  private readonly route = inject(ActivatedRoute);
  readonly router        = inject(Router);

  readonly ticket  = signal<SupportTicket | null>(null);
  readonly loading = signal(true);
  readonly sending = signal(false);

  replyText = '';

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.load(id);
  }

  private load(id: string) {
    this.api.getTicket(id).subscribe({
      next: (t) => { this.ticket.set(t); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  sendReply() {
    const t = this.ticket()!;
    if (!this.replyText.trim() || this.sending()) return;
    this.sending.set(true);
    this.api.respondToTicket(t.id, this.replyText.trim()).subscribe(() => {
      this.replyText = '';
      this.sending.set(false);
      this.load(t.id);
    });
  }

  updateStatus(status: string) {
    const t = this.ticket()!;
    this.api.updateTicket(t.id, { status }).subscribe(() => this.load(t.id));
  }

  updatePriority(priority: string) {
    const t = this.ticket()!;
    this.api.updateTicket(t.id, { priority }).subscribe(() => this.load(t.id));
  }

  formatDate(d: string) { return new Date(d).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' }); }
  formatStatus(s: string) { return s.replace('_', ' '); }
  priorityBadge(p: string) {
    const map: Record<string, string> = { urgent: 'badge badge-red', high: 'badge badge-orange', medium: 'badge badge-blue', low: 'badge badge-gray' };
    return map[p] ?? 'badge badge-gray';
  }
  statusBadge(s: string) {
    const map: Record<string, string> = { open: 'badge badge-orange', in_progress: 'badge badge-blue', resolved: 'badge badge-green', closed: 'badge badge-gray' };
    return map[s] ?? 'badge badge-gray';
  }
}
