import { TestBed } from '@angular/core/testing';
import { provideHttpClient, HttpParams } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { NotesApiService, CreateNoteDto, UpdateNoteDto, ConvertToTaskDto } from './notes-api.service';
import type { Note } from '@overthinking/domain';
import { environment } from '../../../environments/environment';

const BASE_URL = `${environment.apiUrl}/api/notes`;

const makeNote = (overrides: Partial<Note> = {}): Note =>
  ({
    id: 'n1',
    userId: 'u1',
    content: 'Test note',
    type: 'note',
    source: 'text',
    status: 'loose',
    tags: [],
    syncStatus: 'pending',
    version: 1,
    lastSyncedVersion: 0,
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    ...overrides,
  }) as Note;

describe('NotesApiService', () => {
  let service: NotesApiService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(NotesApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  describe('getAll()', () => {
    it('deve fazer GET em /api/notes sem params quando não há filtros', () => {
      service.getAll().subscribe();

      const req = httpTesting.expectOne((r) => r.url === BASE_URL);
      expect(req.request.method).toBe('GET');
      expect(req.request.params.keys()).toHaveLength(0);
      req.flush([]);
    });

    it('deve incluir param status quando fornecido', () => {
      service.getAll({ status: 'loose' }).subscribe();

      const req = httpTesting.expectOne(`${BASE_URL}?status=loose`);
      expect(req.request.params.get('status')).toBe('loose');
      req.flush([]);
    });

    it('deve incluir param projectId quando fornecido', () => {
      service.getAll({ projectId: 'p1' }).subscribe();

      const req = httpTesting.expectOne(`${BASE_URL}?projectId=p1`);
      expect(req.request.params.get('projectId')).toBe('p1');
      req.flush([]);
    });

    it('deve retornar array de notas', () => {
      const notes = [makeNote(), makeNote({ id: 'n2' })];
      let result: Note[] | undefined;

      service.getAll().subscribe((r) => (result = r));
      httpTesting.expectOne((r) => r.url === BASE_URL).flush(notes);

      expect(result).toHaveLength(2);
      expect(result?.[0].id).toBe('n1');
    });
  });

  describe('getById()', () => {
    it('deve fazer GET em /api/notes/:id', () => {
      const note = makeNote();
      let result: Note | undefined;

      service.getById('n1').subscribe((r) => (result = r));

      const req = httpTesting.expectOne(`${BASE_URL}/n1`);
      expect(req.request.method).toBe('GET');
      req.flush(note);

      expect(result?.id).toBe('n1');
    });
  });

  describe('create()', () => {
    it('deve fazer POST em /api/notes com o DTO correto', () => {
      const dto: CreateNoteDto = { content: 'Nova nota', type: 'note', tags: ['idea'] };
      const created = makeNote({ content: 'Nova nota' });

      service.create(dto).subscribe();

      const req = httpTesting.expectOne(BASE_URL);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(dto);
      req.flush(created);
    });
  });

  describe('update()', () => {
    it('deve fazer PATCH em /api/notes/:id com o DTO correto', () => {
      const dto: UpdateNoteDto = { status: 'classified', tags: ['updated'] };

      service.update('n1', dto).subscribe();

      const req = httpTesting.expectOne(`${BASE_URL}/n1`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual(dto);
      req.flush(makeNote({ status: 'classified' }));
    });
  });

  describe('delete()', () => {
    it('deve fazer DELETE em /api/notes/:id', () => {
      service.delete('n1').subscribe();

      const req = httpTesting.expectOne(`${BASE_URL}/n1`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });
  });

  describe('convertToTask()', () => {
    it('deve fazer POST em /api/notes/:id/convert-to-task com o DTO', () => {
      const dto: ConvertToTaskDto = { taskTitle: 'Novo Task', priority: 'high', markNoteAsResolved: true };

      service.convertToTask('n1', dto).subscribe();

      const req = httpTesting.expectOne(`${BASE_URL}/n1/convert-to-task`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(dto);
      req.flush({ task: { id: 't1' } });
    });
  });
});
