import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

export interface AdminStats {
  users: { total: number; free: number; premium: number; admin: number };
  entities: { notes: number; tasks: number; projects: number; canvas: number };
  openErrors: number;
  openTickets: number;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  plan: string;
  role: string;
  isDisabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserDetail extends AdminUser {
  stats: {
    notes: number;
    tasks: number;
    projects: number;
    canvas: number;
    audioSecondsUsed: number;
    syncOperations: number;
  };
}

export interface PagedResult<T> {
  [key: string]: unknown;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AppErrorRecord {
  id: string;
  message: string;
  stack?: string;
  context?: object;
  level: string;
  resolved: boolean;
  createdAt: string;
}

export interface RequestLogRecord {
  id: string;
  method: string;
  path: string;
  statusCode: number;
  duration: number;
  userId?: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  createdAt: string;
  updatedAt: string;
  user: { id: string; name: string; email: string };
  responses: TicketResponse[];
}

export interface TicketResponse {
  id: string;
  content: string;
  isAdminResponse: boolean;
  authorId: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private readonly http = inject(HttpClient);

  getStats() {
    return this.http.get<AdminStats>('/api/admin/stats');
  }

  getUsers(params: { page?: number; limit?: number; search?: string; plan?: string; role?: string } = {}) {
    let p = new HttpParams();
    if (params.page)   p = p.set('page',   params.page);
    if (params.limit)  p = p.set('limit',  params.limit);
    if (params.search) p = p.set('search', params.search);
    if (params.plan)   p = p.set('plan',   params.plan);
    if (params.role)   p = p.set('role',   params.role);
    return this.http.get<{ users: AdminUser[]; total: number; totalPages: number; page: number; limit: number }>('/api/admin/users', { params: p });
  }

  getUser(id: string) {
    return this.http.get<AdminUserDetail>(`/api/admin/users/${id}`);
  }

  updateUser(id: string, data: { plan?: string; role?: string; isDisabled?: boolean }) {
    return this.http.patch<AdminUser>(`/api/admin/users/${id}`, data);
  }

  deleteUser(id: string) {
    return this.http.delete(`/api/admin/users/${id}`);
  }

  getErrors(params: { page?: number; limit?: number; resolved?: boolean } = {}) {
    let p = new HttpParams();
    if (params.page !== undefined)     p = p.set('page',     params.page);
    if (params.limit !== undefined)    p = p.set('limit',    params.limit);
    if (params.resolved !== undefined) p = p.set('resolved', params.resolved);
    return this.http.get<{ errors: AppErrorRecord[]; total: number; totalPages: number; page: number; limit: number }>('/api/admin/errors', { params: p });
  }

  resolveError(id: string) {
    return this.http.patch(`/api/admin/errors/${id}/resolve`, {});
  }

  purgeOldErrors() {
    return this.http.delete<{ deleted: number }>('/api/admin/errors/old');
  }

  getLogs(params: { page?: number; limit?: number; slowOnly?: boolean; errorsOnly?: boolean; path?: string } = {}) {
    let p = new HttpParams();
    if (params.page !== undefined)       p = p.set('page',       params.page);
    if (params.limit !== undefined)      p = p.set('limit',      params.limit);
    if (params.slowOnly !== undefined)   p = p.set('slowOnly',   params.slowOnly);
    if (params.errorsOnly !== undefined) p = p.set('errorsOnly', params.errorsOnly);
    if (params.path)                     p = p.set('path',       params.path);
    return this.http.get<{ logs: RequestLogRecord[]; total: number; totalPages: number; page: number; limit: number }>('/api/admin/logs', { params: p });
  }

  purgeOldLogs() {
    return this.http.delete<{ deleted: number }>('/api/admin/logs/old');
  }

  getTickets(params: { page?: number; limit?: number; status?: string; priority?: string } = {}) {
    let p = new HttpParams();
    if (params.page)     p = p.set('page',     params.page);
    if (params.limit)    p = p.set('limit',    params.limit);
    if (params.status)   p = p.set('status',   params.status);
    if (params.priority) p = p.set('priority', params.priority);
    return this.http.get<{ tickets: SupportTicket[]; total: number; totalPages: number; page: number; limit: number }>('/api/admin/tickets', { params: p });
  }

  getTicket(id: string) {
    return this.http.get<SupportTicket>(`/api/admin/tickets/${id}`);
  }

  respondToTicket(id: string, content: string) {
    return this.http.post<TicketResponse>(`/api/admin/tickets/${id}/respond`, { content });
  }

  updateTicket(id: string, data: { status?: string; priority?: string }) {
    return this.http.patch<SupportTicket>(`/api/admin/tickets/${id}`, data);
  }
}
