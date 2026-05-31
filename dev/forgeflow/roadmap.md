# Roadmap

## Fases MVP

| # | Fase | Status | Descrição |
|---|---|---|---|
| 0 | Project Foundation | ✅ completed | Monorepo pnpm+Turborepo, Docker, PostgreSQL, Redis, MinIO, packages |
| 1 | Domain Contracts | ✅ completed | Tipos, enums, Zod schemas, Prisma schema, migration, seed |
| 2 | Authentication | ✅ completed | NestJS JWT auth, register/login/refresh, Angular auth service+guard |
| 3 | Frontend Shell | ✅ completed | Angular 21 shell, Dexie.js IndexedDB, rotas lazy, layout Material sidenav |
| 4 | Notes & Loose Thoughts | ✅ completed | CRUD notas, inbox, captura rápida, converter nota→tarefa |
| 5 | Projects & Relationships | ✅ completed | CRUD projetos, vínculos N:N com notas/tarefas/canvas |
| 6 | Tasks & Global Kanban | ✅ completed | CRUD tarefas, Kanban CDK DragDrop, 5 colunas, filtro por projeto |
| 7 | Offline Sync Engine | ✅ completed | Dexie syncQueue, auto-sync 30s, POST /sync/batch, status online/offline |
| 8 | Versioning & Conflicts | ✅ completed | EntityVersion no backend, detecção e resolução de conflitos |
| 9 | Canvas Sessions | ✅ completed | Konva.js freehand, cores, espessura, undo/redo, autosave, export PNG |
| 10 | Audio Notes | ✅ completed | Upload metadata, transcriptionStatus, BullMQ stub no backend |
| 11 | Dashboard & Alerts | ✅ completed | Dashboard com resumo, pensamentos soltos, tarefas de hoje, sync status |
| 12 | PWA & Release | ✅ completed | Service Worker (ngsw), manifest, install banner, shortcuts, build produção |

## Para after-MVP
- Fase 2: Organização Inteligente (sugestões IA, busca semântica)
- Fase 3: Canvas Inteligente (reconhecimento de formas)
- Fase 4: Metas + revisão semanal
- Fase 5: Compartilhamento e colaboração em tempo real
- Fase 6: BullMQ job real para transcrição de áudio (Whisper/OpenAI)
- Fase 7: Gravação de áudio no frontend + compressão

## Como rodar localmente

### Infraestrutura
```bash
pnpm docker:up
```

### Backend
```bash
cd apps/api
pnpm dev
# http://localhost:3000/api
# Swagger: http://localhost:3000/docs
```

### Frontend
```bash
cd apps/web
pnpm dev
# http://localhost:4200
```

### Seed
```bash
cd apps/api
pnpm db:seed
# test@overthinking.app / password123
