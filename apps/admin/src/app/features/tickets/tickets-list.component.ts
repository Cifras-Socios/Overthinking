import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminApiService, SupportTicket } from '../../core/api/admin-api.service';

@Component({
  selector: 'app-tickets-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">
      <div>
        <h1>Support Tickets</h1>
        <p class="text-muted" style="margin-top:4px;font-size:13px">{{ total() }} total</p>
      </div>
      <div style="display:flex;gap:8px">
        <select class="input" style="max-width:160px" [(ngModel)]="statusFilter" (ngModelChange)="reload()">
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
        <select class="input" style="max-width:140px" [(ngModel)]="priorityFilter" (ngModelChange)="reload()">
          <option value="">All priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>
    </div>

    <div class="card">
      @if (loading()) {
        <div style="padding:48px;text-align:center;color:var(--text-3)">
          <span class="material-symbols-outlined loading-spinner" style="font-size:28px">progress_activity</span>
        </div>
      } @else if (tickets().length === 0) {
        <div style="padding:48px;text-align:center;color:var(--text-3)">No tickets found.</div>
      } @else {
        <table class="admin-table">
          <thead>
            <tr>
              <th>#</th>
              <th>User</th>
              <th>Title</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Replies</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            @for (t of tickets(); track t.id) {
              <tr style="cursor:pointer" (click)="open(t)">
                <td class="monospace text-muted" style="font-size:11px">{{ t.id.slice(0,8) }}</td>
                <td>
                  <div style="font-weight:500;color:var(--text)">{{ t.user.name }}</div>
                  <div style="font-size:11px;color:var(--text-3)">{{ t.user.email }}</div>
                </td>
                <td style="color:var(--text);font-weight:500;max-width:260px" class="truncate">{{ t.title }}</td>
                <td><span class="badge" [class]="priorityBadge(t.priority)">{{ t.priority }}</span></td>
                <td><span class="badge" [class]="statusBadge(t.status)">{{ formatStatus(t.status) }}</span></td>
                <td class="text-muted">{{ t.responses.length }}</td>
                <td class="text-muted" style="font-size:12px">{{ formatDate(t.createdAt) }}</td>
              </tr>
            }
          </tbody>
        </table>
        <div class="pagination">
          <span>{{ paginationLabel() }}</span>
          <div class="page-controls">
            <button class="btn btn-ghost btn-sm btn-icon" [disabled]="page() <= 1" (click)="prevPage()">
              <span class="material-symbols-outlined" style="font-size:16px">chevron_left</span>
            </button>
            <span>{{ page() }} / {{ totalPages() }}</span>
            <button class="btn btn-ghost btn-sm btn-icon" [disabled]="page() >= totalPages()" (click)="nextPage()">
              <span class="material-symbols-outlined" style="font-size:16px">chevron_right</span>
            </button>
          </div>
        </div>
      }
    </div>
  `,
})
export class TicketsListComponent implements OnInit {
  private readonly api    = inject(AdminApiService);
  private readonly router = inject(Router);

  readonly tickets    = signal<SupportTicket[]>([]);
  readonly loading    = signal(true);
  readonly total      = signal(0);
  readonly page       = signal(1);
  readonly totalPages = signal(1);

  statusFilter   = 'open';
  priorityFilter = '';

  ngOnInit() { this.reload(); }

  reload() {
    this.loading.set(true);
    this.api.getTickets({ page: this.page(), limit: 20, status: this.statusFilter || undefined, priority: this.priorityFilter || undefined }).subscribe({
      next: (res) => {
        this.tickets.set(res.tickets);
        this.total.set(res.total);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  open(t: SupportTicket) { this.router.navigate(['/tickets', t.id]); }
  prevPage() { this.page.update(p => p - 1); this.reload(); }
  nextPage() { this.page.update(p => p + 1); this.reload(); }

  formatDate(d: string) { return new Date(d).toLocaleDateString(); }
  formatStatus(s: string) { return s.replace('_', ' '); }
  priorityBadge(p: string) {
    const map: Record<string, string> = { urgent: 'badge badge-red', high: 'badge badge-orange', medium: 'badge badge-blue', low: 'badge badge-gray' };
    return map[p] ?? 'badge badge-gray';
  }
  statusBadge(s: string) {
    const map: Record<string, string> = { open: 'badge badge-orange', in_progress: 'badge badge-blue', resolved: 'badge badge-green', closed: 'badge badge-gray' };
    return map[s] ?? 'badge badge-gray';
  }
  paginationLabel() { const s = (this.page()-1)*20+1; const e = Math.min(s+19, this.total()); return `${s}–${e} of ${this.total()}`; }
}
