import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from, switchMap, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface TranscriptionResult {
  id: string;
  transcriptionText: string;
  transcriptionStatus: string;
  content: string;
}

export interface TranscriptionUsage {
  usedSeconds: number;
  remainingSeconds: number;
  limitSeconds: number;
}

@Injectable({ providedIn: 'root' })
export class AudioApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/audio`;

  transcribe(noteId: string, audioBlob: Blob, durationSeconds: number): Observable<TranscriptionResult> {
    return from(this.blobToBase64(audioBlob)).pipe(
      switchMap((audioBase64) =>
        this.http.post<TranscriptionResult>(`${this.baseUrl}/${noteId}/transcribe`, {
          audioBase64,
          mimeType: audioBlob.type || 'audio/webm',
          durationSeconds,
        }),
      ),
    );
  }

  getUsage(): Observable<TranscriptionUsage> {
    return this.http.get<TranscriptionUsage>(`${this.baseUrl}/usage`).pipe(
      catchError(() => of({ usedSeconds: 0, remainingSeconds: 3600, limitSeconds: 3600 })),
    );
  }

  private blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Strip the data URL prefix (e.g. "data:audio/webm;base64,")
        resolve(result.split(',')[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
}
