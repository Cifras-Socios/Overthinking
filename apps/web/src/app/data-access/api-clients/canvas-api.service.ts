import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import type { CanvasSession } from '@overthinking/domain';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CanvasApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/canvas`;

  getAll(filters?: { projectId?: string }): Observable<CanvasSession[]> {
    const params: Record<string, string> = {};
    if (filters?.projectId) params['projectId'] = filters.projectId;
    return this.http.get<CanvasSession[]>(this.baseUrl, { params });
  }

  getById(id: string): Observable<CanvasSession> {
    return this.http.get<CanvasSession>(`${this.baseUrl}/${id}`);
  }
}
