import { TestBed } from '@angular/core/testing';
import { ComponentFixture } from '@angular/core/testing';
import { signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { CaptureComponent } from './capture.component';
import { NotesRepository } from '../../data-access/repositories/notes.repository';
import { AuthService } from '../../core/auth/auth.service';
import { AudioApiService, TranscriptionUsage } from '../../data-access/api-clients/audio-api.service';
import { SyncEngineService } from '../../data-access/sync-engine/sync-engine.service';
import type { Note } from '@overthinking/domain';

const makeNote = (id = 'n1'): Note =>
  ({
    id,
    userId: 'u1',
    content: 'Test',
    type: 'note',
    source: 'text',
    status: 'loose',
    tags: [],
    syncStatus: 'pending',
    version: 1,
    lastSyncedVersion: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  }) as Note;

const defaultUsage: TranscriptionUsage = { usedSeconds: 0, remainingSeconds: 3600, limitSeconds: 3600 };

describe('CaptureComponent', () => {
  let fixture: ComponentFixture<CaptureComponent>;
  let component: CaptureComponent;
  let mockNotesRepo: { create: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn> };
  let mockAuthService: { currentUser: ReturnType<typeof signal> };
  let mockDialog: { open: ReturnType<typeof vi.fn> };
  let mockRouter: { navigate: ReturnType<typeof vi.fn> };
  let mockAudioApi: { getUsage: ReturnType<typeof vi.fn>; transcribe: ReturnType<typeof vi.fn> };
  let mockSyncEngine: { startSync: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    mockNotesRepo = {
      create: vi.fn().mockResolvedValue(makeNote()),
      update: vi.fn().mockResolvedValue(undefined),
    };
    mockAuthService = { currentUser: signal({ id: 'u1', name: 'Test', email: 'test@test.com' }) };
    mockDialog = { open: vi.fn().mockReturnValue({ afterClosed: () => of(null) }) };
    mockRouter = { navigate: vi.fn().mockResolvedValue(true) };
    mockAudioApi = {
      getUsage: vi.fn().mockReturnValue(of(defaultUsage)),
      transcribe: vi.fn().mockReturnValue(of({ id: 'n1', transcriptionText: 'Texto transcrito', transcriptionStatus: 'completed', content: 'Texto' })),
    };
    mockSyncEngine = { startSync: vi.fn().mockResolvedValue(undefined) };

    await TestBed.configureTestingModule({
      imports: [CaptureComponent, NoopAnimationsModule],
      providers: [
        { provide: NotesRepository, useValue: mockNotesRepo },
        { provide: AuthService, useValue: mockAuthService },
        { provide: MatDialog, useValue: mockDialog },
        { provide: Router, useValue: mockRouter },
        { provide: AudioApiService, useValue: mockAudioApi },
        { provide: SyncEngineService, useValue: mockSyncEngine },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CaptureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('ngOnInit()', () => {
    it('deve carregar o uso de transcrição ao iniciar', () => {
      expect(mockAudioApi.getUsage).toHaveBeenCalled();
      expect(component.transcriptionUsage()).toEqual(defaultUsage);
    });
  });

  describe('saveNote()', () => {
    it('não deve criar nota quando o conteúdo está vazio', async () => {
      component.content = '';
      await component.saveNote();
      expect(mockNotesRepo.create).not.toHaveBeenCalled();
    });

    it('não deve criar nota quando o conteúdo é apenas espaços', async () => {
      component.content = '   ';
      await component.saveNote();
      expect(mockNotesRepo.create).not.toHaveBeenCalled();
    });

    it('deve criar nota com type "note" e source "text"', async () => {
      component.content = 'Minha nota';
      await component.saveNote();

      expect(mockNotesRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          content: 'Minha nota',
          type: 'note',
          source: 'text',
          status: 'loose',
          userId: 'u1',
        }),
      );
    });

    it('deve limpar o conteúdo após salvar', async () => {
      component.content = 'Nota para limpar';
      await component.saveNote();
      expect(component.content).toBe('');
    });

    it('deve exibir savedMessage após salvar', async () => {
      component.content = 'Nota';
      await component.saveNote();
      expect(component.savedMessage()).toBe(true);
    });

    it('não deve criar nota quando já está salvando', async () => {
      component.content = 'Nota';
      component.saving.set(true);
      await component.saveNote();
      expect(mockNotesRepo.create).not.toHaveBeenCalled();
    });
  });

  describe('saveTodo()', () => {
    it('não deve criar nota quando o conteúdo está vazio', async () => {
      component.content = '';
      await component.saveTodo();
      expect(mockNotesRepo.create).not.toHaveBeenCalled();
    });

    it('deve criar nota com type "todo"', async () => {
      component.content = 'Meu task';
      await component.saveTodo();

      expect(mockNotesRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          content: 'Meu task',
          type: 'todo',
          source: 'text',
        }),
      );
    });

    it('deve limpar o conteúdo após salvar o todo', async () => {
      component.content = 'Task para limpar';
      await component.saveTodo();
      expect(component.content).toBe('');
    });
  });

  describe('usageLabel (computed)', () => {
    it('deve retornar "Audio transcription" quando não há usage', () => {
      component.transcriptionUsage.set(null);
      expect(component.usageLabel()).toBe('Audio transcription');
    });

    it('deve formatar o label com minutos usados e limite', () => {
      component.transcriptionUsage.set({ usedSeconds: 600, remainingSeconds: 3000, limitSeconds: 3600 });
      expect(component.usageLabel()).toBe('10m / 60m transcribed');
    });
  });

  describe('micTooltip (computed)', () => {
    it('deve retornar "Audio note" quando não há usage', () => {
      component.transcriptionUsage.set(null);
      expect(component.micTooltip()).toBe('Audio note');
    });

    it('deve retornar aviso de limite atingido quando remainingSeconds é 0', () => {
      component.transcriptionUsage.set({ usedSeconds: 3600, remainingSeconds: 0, limitSeconds: 3600 });
      expect(component.micTooltip()).toBe('Transcription limit reached (60 min)');
    });

    it('deve retornar minutos restantes quando há usage', () => {
      component.transcriptionUsage.set({ usedSeconds: 0, remainingSeconds: 1800, limitSeconds: 3600 });
      expect(component.micTooltip()).toBe('Audio note — 30m remaining');
    });
  });

  describe('openCanvas()', () => {
    it('deve navegar para /app/canvas', () => {
      component.openCanvas();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/app/canvas']);
    });
  });

  describe('userId', () => {
    it('deve usar "local" quando não há usuário logado', async () => {
      mockAuthService.currentUser.set(null);
      component.content = 'Nota sem usuário';
      await component.saveNote();

      expect(mockNotesRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({ userId: 'local' }),
      );
    });
  });
});
