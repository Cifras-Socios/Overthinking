import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import type { Task } from '@overthinking/domain';
import { environment } from '../../../environments/environment';

export interface CreateTaskDto {
  title: string;
  description?: string;
  priority?: string;
  dueDate?: string;
  projectId?: string;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  status?: string;
  priority?: string;
  dueDate?: string;
}

export interface MoveTaskDto {
  status: string;
}

@Injectable({ providedIn: 'root' })
export class TasksApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/tasks`;

  getAll(filters?: { status?: string; projectId?: string; priority?: string }): Observable<Task[]> {
    let params = new HttpParams();
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.projectId) params = params.set('projectId', filters.projectId);
    if (filters?.priority) params = params.set('priority', filters.priority);
    return this.http.get<Task[]>(this.baseUrl, { params });
  }

  getById(id: string): Observable<Task> {
    return this.http.get<Task>(`${this.baseUrl}/${id}`);
  }

  create(dto: CreateTaskDto): Observable<Task> {
    return this.http.post<Task>(this.baseUrl, dto);
  }

  update(id: string, dto: UpdateTaskDto): Observable<Task> {
    return this.http.patch<Task>(`${this.baseUrl}/${id}`, dto);
  }

  move(id: string, dto: MoveTaskDto): Observable<Task> {
    return this.http.patch<Task>(`${this.baseUrl}/${id}/move`, dto);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
