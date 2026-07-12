# Overthinking

O **Overthinking** é um “cérebro externo” pessoal: uma aplicação web/PWA para capturar pensamentos por texto, áudio ou canvas e organizá-los posteriormente em notas, tarefas, projetos e fluxos Kanban.

O princípio central do produto é:

> Tudo pode nascer solto. O usuário captura primeiro e organiza depois.

O projeto é um monorepo TypeScript com frontend Angular, API NestJS, persistência PostgreSQL e pacotes compartilhados para domínio, validação, sincronização, canvas, áudio e utilitários.

## Objetivos

- Reduzir a sobrecarga mental causada por ideias e tarefas espalhadas.
- Permitir captura rápida, sem exigir classificação no momento do registro.
- Funcionar offline para os fluxos essenciais.
- Sincronizar alterações quando houver conectividade.
- Preservar versões e tratar conflitos sem perder dados.
- Organizar pensamentos soltos em projetos e tarefas acionáveis.
- Oferecer uma lousa visual como parte principal do processo de pensamento.
- Preparar a base para recursos futuros de IA, colaboração e busca inteligente.

## Stack

### Aplicações

- **Frontend principal:** Angular 21, TypeScript, RxJS, Angular Material/CDK, Service Worker e PWA.
- **Painel administrativo:** Angular 21.
- **Backend:** NestJS 11, Express, TypeScript e Swagger.

### Dados e infraestrutura

- **Banco principal:** PostgreSQL 16.
- **ORM e migrations:** Prisma 6.
- **Persistência local:** IndexedDB através do Dexie.
- **Cache/fila:** Redis 7 e Bull.
- **Armazenamento local de objetos:** MinIO, compatível com S3.
- **Autenticação:** JWT com access token e refresh token.
- **Transcrição:** integração com Groq quando `GROQ_API_KEY` está configurada.

### Monorepo e qualidade

- pnpm workspaces.
- Turborepo.
- TypeScript em modo strict.
- Zod para contratos e validação em runtime.
- Jest/Supertest no backend.
- Vitest no frontend.
- ESLint e Prettier.
- Docker Compose para o ambiente local.

## Estrutura do repositório

```text
.
├── apps/
│   ├── web/              # Aplicação principal e PWA
│   ├── api/              # API NestJS e Prisma
│   └── admin/            # Painel administrativo
├── packages/
│   ├── domain/           # Tipos e enums do domínio
│   ├── schemas/          # Schemas Zod e contratos de entrada
│   ├── sync/             # Tipos de operações e conflitos
│   ├── canvas/           # Modelo e exportação do canvas
│   ├── audio/            # Contratos de áudio e transcrição
│   ├── utils/            # Utilitários compartilhados
│   └── config/           # Configurações compartilhadas
├── docs/                 # PRD, especificações, wireframes e referências visuais
├── docker/               # Dockerfiles e configurações de execução
├── docker-compose.yml
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

## Funcionalidades do produto

### Captura e Inbox

- Captura rápida de pensamentos em texto.
- Criação de notas soltas, sem projeto obrigatório.
- Inbox para notas com status `loose`, `suggested`, `classified`, `resolved` e `archived`.
- Conversão de uma nota em tarefa, preservando a origem.
- Gravação de áudio pelo navegador.
- Transcrição e edição do texto transcrito.

### Organização

- Criação, edição, arquivamento e consulta de projetos.
- Associação de notas e tarefas a múltiplos projetos.
- Tarefas sem projeto.
- Status e prioridades de tarefas.
- Datas de vencimento e lembretes como parte do modelo.

### Kanban

- Lista global de tarefas.
- Quadro Kanban com drag and drop.
- Colunas de backlog, todo, doing, review, done e archived.
- Prioridades low, medium, high e urgent.

### Canvas

- Lista e edição de sessões de canvas.
- Dados vetoriais em JSON.
- Elementos de desenho livre, linhas, setas, círculos, retângulos, triângulos, textos e imagens.
- Versionamento e vínculo de sessões a projetos.
- Exportação de canvas prevista no pacote compartilhado.

### Offline e sincronização

- Banco local IndexedDB para dados do frontend.
- Repositório local para notas.
- Motor de sincronização e status de sincronização na interface.
- Operações em lote para sincronização.
- Versionamento de entidades.
- Consulta e resolução de conflitos.

### Conta, planos e suporte

- Cadastro, login, refresh token, logout e consulta do usuário atual.
- Planos free/premium com limites aplicados no backend.
- Checkout e assinatura com gateway mock para desenvolvimento.
- Painel administrativo para usuários, logs, erros e tickets.
- Abertura e resposta de tickets de suporte.

## Estado atual da implementação

Esta seção descreve o que já está representado no código, não uma promessa de que cada fluxo está pronto para produção.

### Implementado

- Monorepo configurado com pnpm e Turborepo.
- Aplicações `web`, `api` e `admin` criadas.
- Modelos Prisma e migrations para usuários, projetos, notas, tarefas, canvas, versões, sync, áudio, assinaturas, pagamentos e suporte.
- Autenticação JWT com proteção de rotas.
- API REST modularizada por domínio.
- CRUD de projetos, notas, tarefas e sessões de canvas.
- Conversão de nota em tarefa.
- Kanban e movimentação de tarefas.
- Captura local de notas e áudio.
- Persistência local com Dexie/IndexedDB.
- Motor e endpoints de sincronização.
- Detecção e resolução de conflitos no contrato da aplicação.
- PWA/service worker configurado para produção.
- Transcrição via Groq quando a chave está disponível.
- Limites de plano para recursos como projetos, tarefas, canvas, áudio e sync.
- Swagger disponível na API.
- Painel administrativo com autenticação própria, usuários, logs, erros e tickets.
- Testes unitários e de integração existentes para partes de autenticação, captura, inbox, API e billing.

### Parcial, mockado ou dependente de configuração

- O gateway de pagamento atual é mock e deve ser substituído por um provedor real antes de cobrança em produção.
- A transcrição depende de `GROQ_API_KEY` e de conectividade.
- MinIO está disponível no Docker Compose, mas o fluxo de produção de arquivos precisa de endurecimento e validação operacional.
- A sincronização está modelada e implementada no backend, porém deve ser validada de ponta a ponta em cenários reais de offline, concorrência e recuperação.
- Alguns recursos de produto, como insights, busca e archive, já possuem telas, mas ainda precisam de validação funcional e integração completa conforme o caso.

## Próximas implementações

Prioridade recomendada:

1. Consolidar o fluxo local-first completo para notas, tarefas e canvas.
2. Testar sincronização real em múltiplos dispositivos e cenários de conflito.
3. Completar a persistência e o upload de áudio com armazenamento de produção.
4. Substituir o gateway mock por um provedor de pagamentos real, com webhooks e idempotência.
5. Completar alertas, lembretes e notificações.
6. Melhorar busca global e adicionar busca semântica.
7. Adicionar exportação completa de canvas para PNG/SVG/PDF.
8. Criar métricas, observabilidade e auditoria de operações sensíveis.
9. Expandir testes e2e, acessibilidade, responsividade e testes offline.
10. Avaliar IA para classificação e agrupamento assistido, sempre mantendo a decisão final com o usuário.

### Fora do MVP ou futuro

- Metas e planejamento avançado.
- Sugestões inteligentes e classificação automática com IA.
- Busca semântica e chat com os próprios dados.
- Colaboração em tempo real.
- Compartilhamento de projetos e canvas.
- Aplicativo nativo e publicação TWA.
- Templates de projetos e marketplace.
- Reconhecimento inteligente de formas no canvas.

## Padrões e decisões de projeto

### Monorepo com pacotes compartilhados

Tipos, enums e contratos ficam em `packages/` para evitar divergência entre frontend e backend. As aplicações consomem os pacotes via dependências `workspace:*`.

### Modularização por domínio

O backend é dividido em módulos NestJS (`auth`, `users`, `projects`, `notes`, `tasks`, `canvas`, `sync`, `audio`, `billing`, `admin` e `tickets`). Cada módulo concentra controller, service e regras relacionadas ao seu contexto.

### Repository pattern no frontend

O acesso a dados locais é separado dos componentes por repositórios, como `NotesRepository`. Isso permite trocar ou combinar IndexedDB, API e fila de sync sem acoplar a interface diretamente à persistência.

### Local-first e sincronização assíncrona

Alterações podem nascer localmente e carregar status de sync. Operações são enviadas em lote para a API, com versões, estados de falha e conflitos explícitos.

### Validação compartilhada

Schemas Zod validam entradas na fronteira da API e fornecem tipos reutilizáveis entre as aplicações.

### Autorização no servidor

Guards JWT, verificação de usuário e limites de plano são aplicados no backend. A interface não é considerada uma camada de segurança.

### Soft delete e versionamento

Entidades sincronizáveis possuem versão e status de sincronização. O modelo de domínio prevê preservação de histórico para restauração e resolução manual de conflitos.

### Componentes standalone e lazy loading

O frontend usa componentes Angular standalone e carrega as features por rota para reduzir o acoplamento e melhorar a inicialização.

## Executando localmente

### Pré-requisitos

- Node.js 20 ou superior.
- pnpm 9 ou superior.
- Docker e Docker Compose.

### Instalação

```bash
pnpm install
```

Suba PostgreSQL, Redis e MinIO:

```bash
pnpm docker:up
```

Configure as variáveis necessárias em um arquivo `.env` na raiz ou no ambiente da API. Os valores padrão do Docker Compose funcionam para desenvolvimento local:

```env
DATABASE_URL=postgresql://overthinking:overthinking@localhost:5432/overthinking
REDIS_URL=redis://localhost:6379
JWT_SECRET=change-me
JWT_REFRESH_SECRET=change-me-refresh
FRONTEND_URL=http://localhost:4200
ADMIN_URL=http://localhost:4201
GROQ_API_KEY=
```

Aplique as migrations:

```bash
pnpm --dir apps/api exec prisma migrate deploy
```

Opcionalmente, carregue dados de demonstração:

```bash
pnpm --dir apps/api run db:seed
```

### Desenvolvimento

```bash
pnpm dev
```

Ou execute cada aplicação individualmente:

```bash
pnpm --dir apps/api run start:dev
pnpm --dir apps/web run start
pnpm --dir apps/admin run start
```

URLs padrão:

- Web: `http://localhost:4200`
- API: `http://localhost:3000/api`
- Swagger: `http://localhost:3000/docs`
- Admin: `http://localhost:4201`
- MinIO Console: `http://localhost:9001`

### Qualidade e build

```bash
pnpm build
pnpm lint
pnpm typecheck
pnpm test
pnpm format:check
```

Testes específicos da API:

```bash
pnpm --dir apps/api run test
pnpm --dir apps/api run test:e2e
pnpm --dir apps/api run test:cov
```

## Principais endpoints da API

Todos os endpoints da aplicação ficam sob o prefixo `/api`.

| Módulo | Endpoints principais |
| --- | --- |
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me` |
| Usuário | `GET /users/me`, `PATCH /users/me/plan` |
| Projetos | `GET/POST /projects`, `GET/PATCH/DELETE /projects/:id` |
| Notas | `GET/POST /notes`, `GET/PATCH/DELETE /notes/:id`, `POST /notes/:id/convert-to-task` |
| Tarefas | `GET/POST /tasks`, `GET/PATCH/DELETE /tasks/:id`, `PATCH /tasks/:id/move` |
| Canvas | `GET/POST /canvas`, `GET/PATCH/DELETE /canvas/:id` |
| Sync | `POST /sync/batch`, `GET /sync/conflicts`, `POST /sync/conflicts/resolve` |
| Áudio | `GET /audio/usage`, `POST /audio/:noteId/upload`, `POST /audio/:noteId/transcribe` |
| Billing | `POST /billing/checkout` |
| Admin | `/admin/stats`, `/admin/users`, `/admin/errors`, `/admin/logs`, `/admin/tickets` |

Consulte o Swagger em `/docs` para os schemas e respostas detalhadas.

## Documentação complementar

- [PRD do produto](docs/prd_overthinking.md)
- [Especificação técnica do monorepo](docs/specs/overthinking_monorepo_technical_spec.md)
- [Roadmap de implementação](docs/specs/overthinking_implementation_roadmap.md)
- [Quebra de componentes Angular](docs/specs/overthinking_angular_component_breakdown.md)
- [Wireframes textuais](docs/specs/overthinking_textual_wireframes.md)
- [Protótipos HTML](docs/html/landing_page.html)
- [Contrato do pacote de sync](packages/sync/src/index.ts)
- [Schema do banco](apps/api/prisma/schema.prisma)

## Segurança e operação

- Não use os segredos padrão do Docker em produção.
- Configure `JWT_SECRET` e `JWT_REFRESH_SECRET` com valores fortes e independentes.
- Não versione arquivos `.env` nem chaves de provedores.
- O gateway de billing mock não deve ser usado para pagamentos reais.
- Faça backup do PostgreSQL e do armazenamento de áudio antes de implantar em produção.
- Valide limites de upload, retenção de áudio, logs e dados pessoais antes do lançamento.

## Licença

O projeto ainda não declara uma licença pública no repositório. Defina a licença antes de distribuir o software externamente.
