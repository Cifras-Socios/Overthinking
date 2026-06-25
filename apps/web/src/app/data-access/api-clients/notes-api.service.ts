import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import type { Note } from '@overthinking/domain';
import { environment } from '../../../environments/environment';

export interface CreateNoteDto {
  title?: string;
  content: string;
  type?: string;
  tags?: string[];
  projectId?: string;
}

export interface UpdateNoteDto {
  title?: string;
  content?: string;
  status?: string;
  type?: string;
  tags?: string[];
  projectIds?: string[];
}

export interface ConvertToTaskDto {
  taskTitle: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  markNoteAsResolved?: boolean;
  projectIds?: string[];
}

@Injectable({ providedIn: 'root' })
export class NotesApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/notes`;

  getAll(filters?: { status?: string; projectId?: string }): Observable<Note[]> {
    let params = new HttpParams();
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.projectId) params = params.set('projectId', filters.projectId);
    return this.http.get<Note[]>(this.baseUrl, { params });
  }

  getById(id: string): Observable<Note> {
    return this.http.get<Note>(`${this.baseUrl}/${id}`);
  }

  create(dto: CreateNoteDto): Observable<Note> {
    return this.http.post<Note>(this.baseUrl, dto);
  }

  update(id: string, dto: UpdateNoteDto): Observable<Note> {
    return this.http.patch<Note>(`${this.baseUrl}/${id}`, dto);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  convertToTask(id: string, dto: ConvertToTaskDto): Observable<{ task: unknown }> {
    return this.http.post<{ task: unknown }>(`${this.baseUrl}/${id}/convert-to-task`, dto);
  }
}
