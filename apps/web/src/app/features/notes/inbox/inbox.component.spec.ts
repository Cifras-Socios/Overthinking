import { TestBed } from '@angular/core/testing';
import { ComponentFixture } from '@angular/core/testing';
import { signal } from '@angular/core';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { InboxComponent } from './inbox.component';
import { NotesRepository } from '../../../data-access/repositories/notes.repository';
import { AuthService } from '../../../core/auth/auth.service';
import type { Note } from '@overthinking/domain';

const makeNote = (overrides: Partial<Note> = {}): Note =>
  ({
    id: `n-${Math.random()}`,
    userId: 'u1',
    content: 'Test note content',
    title: undefined,
    type: 'note',
    source: 'text',
    status: 'loose',
    tags: [],
    syncStatus: 'pending',
    version: 1,
    lastSyncedVersion: 0,
    createdAt: new Date('2026-01-15T10:00:00Z'),
    updatedAt: new Date('2026-01-15T10:00:00Z'),
    ...overrides,
  }) as Note;

describe('InboxComponent', () => {
  let fixture: ComponentFixture<InboxComponent>;
  let component: InboxComponent;
  let mockNotesRepo: { getByStatus: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn>; delete: ReturnType<typeof vi.fn> };
  let mockAuthService: { currentUser: ReturnType<typeof signal> };
  let mockDialog: { open: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    mockNotesRepo = {
      getByStatus: vi.fn().mockResolvedValue([]),
      update: vi.fn().mockResolvedValue(undefined),
      delete: vi.fn().mockResolvedValue(undefined),
    };
    mockAuthService = {
      currentUser: signal({ id: 'u1', name: 'Test', email: 'test@test.com' }),
    };
    mockDialog = {
      open: vi.fn().mockReturnValue({ afterClosed: () => of(null) }),
    };

    await TestBed.configureTestingModule({
      imports: [InboxComponent, NoopAnimationsModule],
      providers: [
        { provide: NotesRepository, useValue: mockNotesRepo },
        { provide: AuthService, useValue: mockAuthService },
        { provide: MatDialog, useValue: mockDialog },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(InboxComponent);
    component = fixture.componentInstance;
  });

  describe('filteredNotes (computed signal)', () => {
    it('deve retornar todas as notas com filtro "all"', () => {
      component.allNotes.set([
        makeNote({ source: 'text' }),
        makeNote({ source: 'audio' }),
        makeNote({ type: 'todo', source: 'text' }),
      ]);
      component.activeFilter.set('all');
      expect(component.filteredNotes()).toHaveLength(3);
    });

    it('deve retornar apenas notas text/canvas com filtro "notes"', () => {
      component.allNotes.set([
        makeNote({ source: 'text' }),
        makeNote({ source: 'canvas' }),
        makeNote({ source: 'audio' }),
      ]);
      component.activeFilter.set('notes');
      expect(component.filteredNotes()).toHaveLength(2);
      expect(component.filteredNotes().every((n) => n.source === 'text' || n.source === 'canvas')).toBe(true);
    });

    it('deve retornar apenas notas do tipo todo com filtro "tasks"', () => {
      component.allNotes.set([
        makeNote({ type: 'note' }),
        makeNote({ type: 'todo' }),
        makeNote({ type: 'todo' }),
      ]);
      component.activeFilter.set('tasks');
      expect(component.filteredNotes()).toHaveLength(2);
      expect(component.filteredNotes().every((n) => n.type === 'todo')).toBe(true);
    });

    it('deve retornar apenas notas de audio com filtro "audio"', () => {
      component.allNotes.set([
        makeNote({ source: 'text' }),
        makeNote({ source: 'audio' }),
      ]);
      component.activeFilter.set('audio');
      expect(component.filteredNotes()).toHaveLength(1);
      expect(component.filteredNotes()[0].source).toBe('audio');
    });

    it('deve retornar lista vazia quando não há notas correspondentes', () => {
      component.allNotes.set([makeNote({ source: 'text' })]);
      component.activeFilter.set('audio');
      expect(component.filteredNotes()).toHaveLength(0);
    });
  });

  describe('ordenação (computed signal)', () => {
    const older = makeNote({ createdAt: new Date('2026-01-01'), title: 'B nota', content: 'B' });
    const newer = makeNote({ createdAt: new Date('2026-06-01'), title: 'A nota', content: 'A' });

    it('deve ordenar por mais recente primeiro com sort "newest"', () => {
      component.allNotes.set([older, newer]);
      component.activeSort.set('newest');
      expect(component.filteredNotes()[0].createdAt).toEqual(newer.createdAt);
    });

    it('deve ordenar por mais antigo primeiro com sort "oldest"', () => {
      component.allNotes.set([newer, older]);
      component.activeSort.set('oldest');
      expect(component.filteredNotes()[0].createdAt).toEqual(older.createdAt);
    });

    it('deve ordenar alfabeticamente com sort "az"', () => {
      component.allNotes.set([older, newer]);
      component.activeSort.set('az');
      expect(component.filteredNotes()[0].title).toBe('A nota');
    });
  });

  describe('setFilter()', () => {
    it('deve atualizar o activeFilter signal', () => {
      component.setFilter('audio');
      expect(component.activeFilter()).toBe('audio');
    });

    it('deve aceitar todos os filtros válidos', () => {
      (['all', 'notes', 'tasks', 'audio'] as const).forEach((f) => {
        component.setFilter(f);
        expect(component.activeFilter()).toBe(f);
      });
    });
  });

  describe('setSort()', () => {
    it('deve atualizar o activeSort signal', () => {
      component.setSort('oldest');
      expect(component.activeSort()).toBe('oldest');
    });

    it('deve aceitar todos os sorts válidos', () => {
      (['newest', 'oldest', 'az'] as const).forEach((s) => {
        component.setSort(s);
        expect(component.activeSort()).toBe(s);
      });
    });
  });

  describe('sortLabel (computed)', () => {
    it('deve retornar "Newest first" para newest', () => {
      component.activeSort.set('newest');
      expect(component.sortLabel()).toBe('Newest first');
    });

    it('deve retornar "Oldest first" para oldest', () => {
      component.activeSort.set('oldest');
      expect(component.sortLabel()).toBe('Oldest first');
    });

    it('deve retornar "A–Z" para az', () => {
      component.activeSort.set('az');
      expect(component.sortLabel()).toBe('A–Z');
    });
  });

  describe('getPreview()', () => {
    it('deve retornar o conteúdo inteiro quando menor que 180 chars', () => {
      const short = 'texto curto';
      expect(component.getPreview(short)).toBe(short);
    });

    it('deve truncar em 180 chars e adicionar "..." quando conteúdo é longo', () => {
      const long = 'a'.repeat(200);
      const result = component.getPreview(long);
      expect(result.length).toBe(183); // 180 + '...'
      expect(result.endsWith('...')).toBe(true);
    });

    it('deve retornar exatamente o texto quando tem exatamente 180 chars', () => {
      const exact = 'x'.repeat(180);
      expect(component.getPreview(exact)).toBe(exact);
    });
  });

  describe('getSyncShortLabel()', () => {
    it.each([
      ['synced', 'Synced'],
      ['pending', 'Saved locally'],
      ['syncing', 'Syncing...'],
      ['conflict', 'Conflict'],
      ['failed', 'Sync failed'],
    ])('deve mapear "%s" para "%s"', (status, expected) => {
      expect(component.getSyncShortLabel(status)).toBe(expected);
    });

    it('deve retornar o próprio status para status desconhecido', () => {
      expect(component.getSyncShortLabel('unknown_status')).toBe('unknown_status');
    });
  });

  describe('isPast()', () => {
    it('deve retornar false para data futura', () => {
      const future = new Date(Date.now() + 86400000).toISOString();
      expect(component.isPast(future)).toBe(false);
    });

    it('deve retornar true para data passada', () => {
      const past = new Date(Date.now() - 86400000).toISOString();
      expect(component.isPast(past)).toBe(true);
    });

    it('deve retornar false quando date é undefined', () => {
      expect(component.isPast(undefined)).toBe(false);
    });
  });

  describe('archiveNote()', () => {
    it('deve chamar notesRepo.update com status archived', async () => {
      const note = makeNote({ id: 'n1' });
      component.allNotes.set([note]);

      await component.archiveNote(note);

      expect(mockNotesRepo.update).toHaveBeenCalledWith('n1', { status: 'archived' });
    });

    it('deve remover a nota da lista após arquivar', async () => {
      const note = makeNote({ id: 'n1' });
      const other = makeNote({ id: 'n2' });
      component.allNotes.set([note, other]);

      await component.archiveNote(note);

      expect(component.allNotes().find((n) => n.id === 'n1')).toBeUndefined();
      expect(component.allNotes()).toHaveLength(1);
    });
  });

  describe('deleteNote()', () => {
    it('deve chamar notesRepo.delete com o id correto', async () => {
      const note = makeNote({ id: 'n1' });
      component.allNotes.set([note]);

      await component.deleteNote(note);

      expect(mockNotesRepo.delete).toHaveBeenCalledWith('n1');
    });

    it('deve remover a nota da lista após deletar', async () => {
      const note = makeNote({ id: 'n1' });
      component.allNotes.set([note, makeNote({ id: 'n2' })]);

      await component.deleteNote(note);

      expect(component.allNotes()).toHaveLength(1);
      expect(component.allNotes()[0].id).toBe('n2');
    });
  });

  describe('loadNotes()', () => {
    it('deve chamar getByStatus com userId e "loose"', async () => {
      await component.loadNotes();
      expect(mockNotesRepo.getByStatus).toHaveBeenCalledWith('u1', 'loose');
    });

    it('deve usar "local" como userId quando não há usuário logado', async () => {
      mockAuthService.currentUser.set(null as unknown as { id: string });
      await component.loadNotes();
      expect(mockNotesRepo.getByStatus).toHaveBeenCalledWith('local', 'loose');
    });

    it('deve definir loading como false após carregar', async () => {
      expect(component.loading()).toBe(true);
      await component.loadNotes();
      expect(component.loading()).toBe(false);
    });

    it('deve popular allNotes com o resultado do repositório', async () => {
      const notes = [makeNote(), makeNote()];
      mockNotesRepo.getByStatus.mockResolvedValue(notes);

      await component.loadNotes();

      expect(component.allNotes()).toHaveLength(2);
    });
  });
});
