# Decisions

## D-001 — Monorepo tooling
**Decisão:** pnpm workspaces + Turborepo  
**Alternativa descartada:** Nx  
**Razão:** Menor complexidade para fase inicial. Nx é mais adequado para equipes grandes com workspaces complexos. Turborepo oferece caching e task orchestration suficientes.

## D-002 — Frontend framework
**Decisão:** Angular standalone components + PWA  
**Razão:** Alinhado com o PRD. Standalone components (Angular 17+) eliminam a necessidade de NgModules explícitos, simplificando a estrutura.

## D-003 — UI toolkit
**Decisão:** Angular Material + Tailwind para casos customizados  
**Razão:** Material oferece componentes acessíveis e polidos para MVP. Tailwind para ajustes visuais sem conflito.

## D-004 — Local storage
**Decisão:** Dexie.js sobre IndexedDB nativo  
**Razão:** API mais simples, suporte a TypeScript robusto, transações e queries expressivas.

## D-005 — Canvas
**Decisão:** Konva.js  
**Razão:** Abstraí API do Canvas 2D com suporte a shapes, eventos, hit detection e export PNG nativo.

## D-006 — Backend framework
**Decisão:** NestJS + TypeScript  
**Razão:** Alinhado com o PRD. DI nativo, modular, suporte a BullMQ, Prisma e WebSocket futuro.

## D-007 — ORM
**Decisão:** Prisma  
**Razão:** Type safety excelente, migrations declarativas, ótima DX com PostgreSQL.

## D-008 — Validação compartilhada
**Decisão:** Zod em packages/schemas  
**Razão:** Runtime validation + TypeScript type inference. Compartilhável entre frontend e backend sem duplicação.

## D-009 — Fila de jobs
**Decisão:** BullMQ + Redis  
**Razão:** Necessário para jobs de transcrição de áudio. BullMQ é a solução mais madura para NestJS.

## D-010 — Object storage para áudio
**Decisão:** MinIO em dev, S3-compatible em produção  
**Razão:** MinIO permite desenvolvimento local sem dependências externas. Mesma API para produção.

## D-011 — Autenticação
**Decisão:** JWT + Refresh Tokens  
**Razão:** Stateless, simples para MVP. Refresh token para melhor UX sem login frequente.

## D-012 — Estratégia offline
**Decisão:** IndexedDB como fonte primária de verdade no cliente  
**syncStatus field** em cada entidade: `synced | pending | syncing | conflict | failed`  
**Razão:** Alinhado com o PRD. Todo dado nasce localmente e sincroniza depois.

## D-013 — Resolução de conflitos
**Decisão:** Apresentar ao usuário as duas versões (local e servidor) e deixar ele escolher  
**Opções:** Manter local / Manter servidor / Salvar ambas  
**Razão:** Princípio do produto: "o sistema ajuda, mas não decide sozinho".

## D-014 — Estrutura de pastas do monorepo
**Decisão:** Conforme spec `overthinking_monorepo_technical_spec.md`
```
apps/web      → Angular PWA
apps/api      → NestJS
packages/domain    → tipos de domínio
packages/schemas   → Zod schemas + DTOs
packages/sync      → contratos de sincronização
packages/canvas    → modelo de dados do canvas
packages/audio     → contratos de áudio/transcrição
packages/config    → tsconfig, eslint, prettier base
packages/utils     → helpers compartilhados
```
