# Project Planning

## Goal
Construir o **Overthinking** — aplicação web/PWA pessoal, offline-first, como cérebro externo.

## Fase atual
`planning` (consolidação concluída)

## Documentação disponível
- `docs/prd_overthinking.md` — PRD completo
- `docs/specs/overthinking_monorepo_technical_spec.md` — Spec técnica do monorepo
- `docs/specs/overthinking_implementation_roadmap.md` — Roadmap de 13 fases
- `docs/specs/overthinking_angular_component_breakdown.md` — Breakdown de componentes Angular
- `docs/specs/overthinking_textual_wireframes.md` — Wireframes textuais
- `docs/html/` — 11 mockups HTML das telas

## Decisões técnicas consolidadas
Ver `decisions.md` para lista completa (D-001 a D-014).

### Stack resumida
| Camada | Tecnologia |
|---|---|
| Frontend | Angular 17+ standalone + PWA + Angular Material |
| Local DB | Dexie.js (IndexedDB) |
| Canvas | Konva.js |
| Backend | NestJS + TypeScript |
| ORM | Prisma + PostgreSQL |
| Validação | Zod (compartilhado) |
| Fila | BullMQ + Redis |
| Storage | MinIO (dev) / S3 (prod) |
| Auth | JWT + Refresh Tokens |
| Monorepo | pnpm workspaces + Turborepo |

## Fases de implementação

| Fase | Escopo | Prioridade |
|---|---|---|
| 0 | Project Foundation — monorepo, tooling, Docker | CRÍTICA |
| 1 | Domain Contracts — tipos compartilhados, Zod schemas | CRÍTICA |
| 2 | Auth — registro, login, JWT, guards | ALTA |
| 3 | Frontend Shell — app Angular, Dexie setup, IndexedDB, rotas | ALTA |
| 4 | Notes — captura rápida, notas soltas, inbox | ALTA |
| 5 | Projects — CRUD projetos, vínculos nota/tarefa/canvas | ALTA |
| 6 | Tasks + Kanban global | ALTA |
| 7 | Offline Sync Engine — fila, syncStatus, backend sync | CRÍTICA |
| 8 | Versioning + Conflict Resolution | ALTA |
| 9 | Canvas Sessions — Konva.js, JSON vetorial, export PNG | MÉDIA |
| 10 | Audio Notes — gravação, compressão, transcrição | MÉDIA |
| 11 | Dashboard + Alertas | MÉDIA |
| 12 | PWA polish, testes, hardening, release | ALTA |

## Ordem recomendada de execução

1. **Phase 0** — sem isso nada funciona
2. **Phase 1** — contratos antes de código
3. **Phase 2** — auth antes de qualquer feature
4. **Phase 3** — shell frontend, IndexedDB operacional
5. **Phases 4–6** — features principais em ordem lógica
6. **Phase 7** — sync engine após features básicas funcionarem offline
7. **Phases 8–11** — features avançadas após núcleo estável
8. **Phase 12** — polimento final

## Próximas tarefas imediatas
1. Confirmar decisões técnicas com o usuário
2. Iniciar Phase 0 — Project Foundation
3. Iniciar Phase 1 — Domain Contracts
