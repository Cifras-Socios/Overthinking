import { Injectable, signal } from '@angular/core';

export type ThemeId = '' | 'dark' | 'paper' | 'focus' | 'midnight' | 'breeze';

export interface ThemePreset {
  id: ThemeId;
  label: string;
  description: string;
  previewFrom: string;
  previewTo: string;
  accentColor: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  { id: '',         label: 'Calm Mind',     description: 'Light & airy',   previewFrom: '#e8edf5', previewTo: '#f8f9fb',  accentColor: 'oklch(0.52 0.175 242)' },
  { id: 'dark',     label: 'Deep Focus',    description: 'Dark & focused', previewFrom: '#1a1d26', previewTo: '#12141c',  accentColor: 'oklch(0.68 0.155 242)' },
  { id: 'paper',    label: 'Paper Desk',    description: 'Warm & classic', previewFrom: '#f5f0e8', previewTo: '#faf7f2',  accentColor: 'oklch(0.53 0.165 55)'  },
  { id: 'focus',    label: 'Deep Focus II', description: 'Pure black',     previewFrom: '#161616', previewTo: '#0a0a0a',  accentColor: 'oklch(0.70 0.160 262)' },
  { id: 'midnight', label: 'Midnight',      description: 'Dark with mint', previewFrom: '#101820', previewTo: '#080e14',  accentColor: 'oklch(0.73 0.155 162)' },
  { id: 'breeze',   label: 'Amazon Breeze', description: 'Teal & fresh',   previewFrom: '#d8f0ee', previewTo: '#f0faf9',  accentColor: 'oklch(0.53 0.170 192)' },
];

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly KEY = 'overthinking_data_theme';

  readonly current = signal<ThemeId>(
    (localStorage.getItem(this.KEY) as ThemeId) ?? 'dark'
  );

  apply(theme: ThemeId): void {
    if (theme) {
      document.documentElement.setAttribute('data-theme', theme);
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    localStorage.setItem(this.KEY, theme);
    this.current.set(theme);
  }

  init(): void {
    this.apply(this.current());
  }
}
