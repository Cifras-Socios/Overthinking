# PRD — Overthinking

## 1. Visão do Produto

**Overthinking** é uma aplicação pessoal, web e PWA, criada para funcionar como um cérebro externo. A aplicação permite capturar pensamentos livremente por texto, áudio ou lousa digital, salvar tudo localmente, sincronizar quando possível e organizar depois em projetos, tarefas, Kanban e sessões visuais.

O produto deve priorizar simplicidade, liberdade de uso e confiança. O usuário não precisa planejar tudo antes de registrar uma ideia. Ele pode capturar primeiro e organizar depois.

### Frase central do produto

> Tudo pode nascer solto. O usuário organiza depois. O sistema ajuda sem atrapalhar.

### Posicionamento

Overthinking é uma ferramenta de organização pessoal para pessoas que pensam em muitas coisas ao mesmo tempo e precisam tirar ideias da cabeça sem perder contexto, clareza e continuidade.

---

## 2. Problema

Pessoas que lidam com muitas ideias, tarefas, projetos e responsabilidades geralmente espalham seus pensamentos em vários lugares:

- Bloco de notas;
- WhatsApp;
- Papel;
- Trello;
- Notion;
- Fotos;
- Áudios;
- Aplicativos de tarefa;
- Memória pessoal.

Isso gera perda de contexto, esquecimento, acúmulo mental e dificuldade de transformar pensamentos soltos em ação.

O Overthinking resolve esse problema permitindo que o usuário capture rapidamente qualquer pensamento e depois organize de forma simples e visual.

---

## 3. Objetivos do Produto

### Objetivo principal

Criar uma aplicação pessoal offline-first que permita capturar, organizar e revisar pensamentos, tarefas, notas, projetos e lousas digitais de maneira simples e intuitiva.

### Objetivos secundários

- Reduzir sobrecarga mental;
- Evitar perda de ideias;
- Permitir captura rápida sem fricção;
- Organizar tarefas em Kanban global;
- Permitir organização por projetos;
- Permitir criação e salvamento de sessões de lousa;
- Funcionar offline;
- Sincronizar automaticamente quando possível;
- Preservar versões em caso de conflito;
- Dar liberdade para notas, tarefas e lousas nascerem sem projeto.

---

## 4. Princípios do Produto

## 4.1. Tudo pode nascer solto

Notas, tarefas e lousas podem ser criadas sem projeto, tag, prioridade ou categoria.

## 4.2. Captura primeiro, organização depois

A aplicação não deve interromper o fluxo de pensamento do usuário.

## 4.3. Offline é padrão, não exceção

O usuário deve conseguir capturar notas, criar tarefas e desenhar lousas mesmo sem internet.

## 4.4. Nunca perder dados

Conflitos de sincronização devem preservar versões e permitir que o usuário escolha o que manter.

## 4.5. A lousa é parte do pensamento

O canvas não deve ser tratado apenas como anexo. Ele é uma forma principal de raciocínio visual.

## 4.6. O sistema ajuda, mas não decide sozinho

Sugestões inteligentes podem existir no futuro, mas o usuário mantém o controle.

---

## 5. Público-alvo

### Público inicial

Usuários individuais que precisam organizar pensamentos, tarefas, ideias, estudos, projetos pessoais e profissionais.

### Perfis com maior aderência

- Desenvolvedores;
- Criadores de produto;
- Estudantes;
- Empreendedores;
- Profissionais que gerenciam muitos projetos;
- Pessoas que usam notas soltas e listas de tarefas;
- Pessoas que pensam visualmente;
- Pessoas que precisam capturar ideias por áudio.

---

## 6. Escopo do MVP

O MVP deve entregar uma experiência pessoal, offline-first, simples e funcional.

### Funcionalidades incluídas no MVP

#### Captura

- Criar nota por texto;
- Criar nota por áudio;
- Comprimir áudio;
- Salvar áudio localmente;
- Transcrever áudio quando online;
- Editar transcrição;
- Escolher manter ou apagar áudio original.

#### Organização

- Inbox de pensamentos soltos;
- Criar projetos;
- Editar projetos;
- Arquivar projetos;
- Vincular notas a múltiplos projetos;
- Vincular tarefas a múltiplos projetos;
- Vincular lousas a projetos;
- Converter nota em tarefa;
- Manter vínculo entre nota original e tarefa criada.

#### Kanban

- Kanban global;
- Kanban filtrado por projeto;
- Criar tarefa sem projeto;
- Mover tarefas entre colunas;
- Definir prioridade;
- Definir prazo opcional.

#### Lousa / Canvas

- Criar sessão de lousa;
- Desenhar com caneta;
- Selecionar cor;
- Selecionar espessura;
- Desfazer última ação;
- Refazer última ação;
- Salvar sessão offline;
- Persistir em JSON vetorial;
- Vincular sessão a um ou mais projetos;
- Exportar lousa como PNG.

#### Offline-first e sincronização

- Salvar dados localmente no dispositivo;
- Detectar estado online/offline;
- Criar fila de sincronização;
- Sincronizar quando a internet voltar;
- Detectar conflitos;
- Versionar notas, tarefas e lousas;
- Permitir que o usuário escolha a versão em caso de conflito.

#### Alertas

- Alertar pensamentos soltos;
- Alertar tarefas avulsas;
- Alertar áudios aguardando transcrição;
- Alertar conflitos de sincronização;
- Alertar lousas não sincronizadas.

---

## 7. Fora do Escopo do MVP

As seguintes funcionalidades ficam para versões futuras:

- Metas;
- IA avançada;
- Sugestão inteligente de agrupamento;
- Busca semântica;
- Colaboração em tempo real;
- Compartilhamento de projetos;
- Compartilhamento de lousas;
- Exportação para PDF;
- Exportação para SVG;
- Aplicativo nativo completo;
- TWA publicado na Play Store;
- Reconhecimento inteligente de formas no canvas;
- Templates de projetos;
- Marketplace de modelos;
- Chat com os próprios dados.

---

## 8. Módulos do Produto

## 8.1. Dashboard

Tela inicial da aplicação.

### Deve exibir

- Captura rápida;
- Botão para gravar áudio;
- Botão para nova tarefa;
- Botão para nova lousa;
- Resumo de hoje;
- Pensamentos soltos;
- Tarefas em andamento;
- Projetos recentes;
- Lousas recentes;
- Status de sincronização.

### Exemplo de estrutura

```text
Overthinking

[Capturar pensamento...]
[Gravar áudio]
[Nova tarefa]
[Nova lousa]

Hoje
- 3 tarefas para revisar
- 1 áudio aguardando transcrição
- 2 notas antigas sem classificação

Pensamentos Soltos
- 7 notas sem projeto
- 3 notas com sugestão pendente
- 2 tarefas avulsas

Tarefas em andamento
- Criar lousa offline
- Testar IndexedDB
- Definir modelo de sincronização

Projetos recentes
- Overthinking
- Estudos
- Ideias de produto

Lousas recentes
- Arquitetura do app
- Fluxo de sincronização
- Ideias do MVP
```

---

## 8.2. Inbox / Pensamentos Soltos

Área onde ficam notas, ideias, tarefas ou registros que ainda não foram classificados.

### Regras

- Toda nota sem projeto pode aparecer como pensamento solto;
- Toda tarefa sem projeto pode aparecer como tarefa avulsa;
- Toda lousa sem projeto pode aparecer como sessão livre;
- O usuário pode organizar depois;
- O sistema deve alertar itens antigos não classificados.

### Ações possíveis

- Classificar em projeto;
- Adicionar tags;
- Converter em tarefa;
- Marcar como resolvido;
- Arquivar;
- Excluir;
- Manter solto.

---

## 8.3. Projetos

Projetos são agrupadores flexíveis de notas, tarefas e lousas.

### Características

- Um projeto pertence a um usuário;
- Um projeto pode ter várias notas;
- Um projeto pode ter várias tarefas;
- Um projeto pode ter várias lousas;
- Uma nota pode pertencer a vários projetos;
- Uma tarefa pode pertencer a vários projetos;
- Uma lousa pode pertencer a vários projetos.

### Status de projeto

- Ativo;
- Pausado;
- Concluído;
- Arquivado.

---

## 8.4. Notas

Notas são registros textuais ou transcrições de áudio.

### Tipos de nota

- Nota comum;
- Ideia;
- Tarefa em potencial;
- Decisão;
- Lembrete.

### Fontes de nota

- Texto;
- Áudio;
- Canvas;
- Importação futura.

### Estados

- Solta;
- Sugerida;
- Classificada;
- Resolvida;
- Arquivada.

---

## 8.5. Áudio e Transcrição

O usuário poderá gravar uma nota em áudio.

### Fluxo

1. Usuário inicia gravação;
2. Usuário finaliza gravação;
3. Aplicação comprime o áudio;
4. Áudio é salvo localmente;
5. Nota é criada com status de transcrição pendente;
6. Quando online, áudio é enviado para transcrição;
7. Texto transcrito é vinculado à nota;
8. Usuário pode editar a transcrição;
9. Usuário escolhe manter ou apagar o áudio original.

### Configuração do áudio original

O usuário poderá escolher:

- Manter áudio original;
- Apagar áudio automaticamente após transcrição;
- Perguntar sempre.

### Recomendação padrão

Perguntar sempre.

### Limites iniciais

- Duração máxima recomendada: 5 minutos;
- Compressão ativada por padrão;
- Transcrição realizada quando online;
- Edição manual da transcrição permitida.

---

## 8.6. Tarefas

Tarefas representam ações executáveis.

### Regras

- Uma tarefa pode existir sem projeto;
- Uma tarefa pode pertencer a múltiplos projetos;
- Uma tarefa pode nascer a partir de uma nota;
- A nota original deve permanecer salva;
- Ao converter nota em tarefa, o sistema deve perguntar se a nota deve ser marcada como resolvida.

### Status de tarefa

- Backlog;
- A fazer;
- Fazendo;
- Em revisão;
- Concluído;
- Arquivado.

### Prioridade

- Baixa;
- Média;
- Alta;
- Urgente.

---

## 8.7. Kanban

O Kanban é a principal visualização de tarefas.

### Tipos

#### Kanban Global

Mostra todas as tarefas do usuário.

#### Kanban por Projeto

Mostra tarefas vinculadas a um projeto específico.

### Comportamento

O Kanban por projeto deve ser um filtro sobre o Kanban global, não uma estrutura separada.

### Colunas iniciais

- Backlog;
- A fazer;
- Fazendo;
- Em revisão;
- Concluído.

---

## 8.8. Lousa / Canvas

A lousa é uma área visual para desenhar ideias, mapas mentais, fluxos, diagramas e raciocínios.

### Funcionalidades do MVP

- Criar sessão;
- Nomear sessão;
- Desenhar com caneta;
- Escolher cor;
- Escolher espessura;
- Desfazer;
- Refazer;
- Salvar offline;
- Salvar como JSON vetorial;
- Vincular a projetos;
- Exportar como PNG.

### Funcionalidades futuras

- Caneta inteligente;
- Reconhecimento de círculos;
- Reconhecimento de retângulos;
- Reconhecimento de linhas;
- Reconhecimento de setas;
- Atalhos avançados;
- Exportação SVG;
- Exportação PDF;
- Compartilhamento;
- Colaboração em tempo real.

---

## 9. Regras de Negócio

## 9.1. Criação livre

Notas, tarefas e lousas podem ser criadas sem projeto.

## 9.2. Associação múltipla

Notas, tarefas e lousas podem ser associadas a múltiplos projetos.

## 9.3. Privacidade

Todas as lousas são privadas por padrão.

## 9.4. Conversão de nota em tarefa

Ao converter nota em tarefa:

- Criar nova tarefa;
- Manter nota original;
- Criar vínculo entre nota e tarefa;
- Perguntar se a nota deve ser marcada como resolvida.

## 9.5. Áudio

- Áudio deve ser comprimido;
- Áudio pode ser mantido ou removido conforme escolha do usuário;
- Transcrição depende de conexão, salvo se houver transcrição local no futuro.

## 9.6. Sincronização

- Todo dado criado offline deve ser salvo localmente;
- Toda alteração offline deve gerar uma operação de sincronização;
- Quando online, a aplicação deve tentar sincronizar;
- Em caso de conflito, o usuário escolhe;
- Nenhuma versão deve ser descartada automaticamente sem registro.

---

## 10. Estratégia Offline-first

O Overthinking deve funcionar mesmo sem internet.

### Dados que devem funcionar offline

- Notas de texto;
- Tarefas;
- Projetos já carregados;
- Lousas;
- Áudios gravados;
- Edição de transcrições já existentes;
- Kanban local.

### Fluxo offline

```text
Usuário cria ou edita algo
↓
Aplicação salva no IndexedDB
↓
Item recebe syncStatus = pending
↓
Operação entra na fila de sincronização
↓
Quando online, aplicação envia alterações ao backend
↓
Backend confirma ou aponta conflito
↓
Frontend atualiza status
```

### Estados de sincronização

```ts
type SyncStatus =
  | 'synced'
  | 'pending'
  | 'syncing'
  | 'conflict'
  | 'failed';
```

### Mensagens de interface

- Salvo neste dispositivo;
- Sincronizando;
- Sincronizado;
- Conflito encontrado;
- Falha ao sincronizar.

---

## 11. Sincronização e Conflitos

## 11.1. Decisão

Quando houver conflito, o usuário escolhe qual versão manter.

## 11.2. Opções no MVP

- Manter versão local;
- Manter versão do servidor;
- Salvar as duas versões.

## 11.3. Opção futura

- Mesclar manualmente.

## 11.4. Exemplo de conflito

```text
Conflito encontrado

Esta nota foi alterada em dois lugares diferentes.

Versão local:
"Estudar IndexedDB com Angular e testar autosave."

Versão do servidor:
"Estudar IndexedDB com Angular, PWA e sincronização."

O que deseja fazer?

[Manter versão local]
[Manter versão do servidor]
[Salvar as duas versões]
```

---

## 12. Versionamento

O sistema deve manter histórico das principais entidades.

### Entidades versionadas

- Notas;
- Tarefas;
- Sessões de lousa.

### Entidade de versão

```ts
EntityVersion {
  id: string;
  userId: string;

  entityType: 'note' | 'task' | 'canvas_session';
  entityId: string;

  version: number;
  data: object;

  source: 'local' | 'server';
  reason: 'created' | 'updated' | 'conflict' | 'manual_restore' | 'autosave';

  createdAt: Date;
}
```

### Versionamento do canvas

Para evitar excesso de dados:

- Autosave local a cada 3–5 segundos;
- Snapshot versionado a cada 1–2 minutos;
- Snapshot ao sair da sessão;
- Snapshot antes de resolver conflito;
- Snapshot antes de exportar.

---

## 13. Modelo de Dados Inicial

## 13.1. User

```ts
User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}
```

## 13.2. Project

```ts
Project {
  id: string;
  userId: string;
  name: string;
  description?: string;
  status: 'active' | 'paused' | 'completed' | 'archived';
  color?: string;
  icon?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

## 13.3. Note

```ts
Note {
  id: string;
  userId: string;

  title?: string;
  content: string;

  source: 'text' | 'audio' | 'canvas' | 'imported';
  type: 'note' | 'idea' | 'todo' | 'decision' | 'reminder';
  status: 'loose' | 'suggested' | 'classified' | 'resolved' | 'archived';

  audioUrl?: string;
  localAudioPath?: string;
  audioStatus?: 'recording' | 'saved' | 'compressed' | 'uploaded' | 'deleted';

  transcriptionText?: string;
  transcriptionStatus?: 'pending' | 'processing' | 'completed' | 'failed';

  keepOriginalAudio?: boolean;

  tags: string[];
  reminderAt?: Date;

  version: number;
  lastSyncedVersion: number;
  syncStatus: 'synced' | 'pending' | 'syncing' | 'conflict' | 'failed';

  createdAt: Date;
  updatedAt: Date;
}
```

## 13.4. Task

```ts
Task {
  id: string;
  userId: string;

  title: string;
  description?: string;

  sourceNoteId?: string;

  status: 'backlog' | 'todo' | 'doing' | 'review' | 'done' | 'archived';
  priority: 'low' | 'medium' | 'high' | 'urgent';

  dueDate?: Date;
  reminderAt?: Date;

  version: number;
  lastSyncedVersion: number;
  syncStatus: 'synced' | 'pending' | 'syncing' | 'conflict' | 'failed';

  createdAt: Date;
  updatedAt: Date;
}
```

## 13.5. CanvasSession

```ts
CanvasSession {
  id: string;
  userId: string;

  name: string;
  description?: string;

  data: CanvasData;
  thumbnailUrl?: string;

  visibility: 'private';

  version: number;
  lastSyncedVersion: number;
  syncStatus: 'synced' | 'pending' | 'syncing' | 'conflict' | 'failed';

  createdAt: Date;
  updatedAt: Date;
}
```

## 13.6. CanvasData

```ts
CanvasData {
  width: number;
  height: number;
  background?: string;

  elements: CanvasElement[];

  viewport?: {
    x: number;
    y: number;
    zoom: number;
  };
}
```

## 13.7. CanvasElement

```ts
CanvasElement {
  id: string;

  type:
    | 'freehand'
    | 'line'
    | 'arrow'
    | 'circle'
    | 'rectangle'
    | 'triangle'
    | 'text'
    | 'image';

  x: number;
  y: number;

  points?: Array<{ x: number; y: number }>;

  width?: number;
  height?: number;
  radius?: number;

  strokeColor?: string;
  fillColor?: string;
  strokeWidth?: number;

  text?: string;

  createdAt: Date;
  updatedAt: Date;
}
```

## 13.8. Relacionamentos

```ts
NoteProject {
  id: string;
  noteId: string;
  projectId: string;
  createdAt: Date;
}
```

```ts
TaskProject {
  id: string;
  taskId: string;
  projectId: string;
  createdAt: Date;
}
```

```ts
CanvasProject {
  id: string;
  canvasSessionId: string;
  projectId: string;
  createdAt: Date;
}
```

## 13.9. SyncOperation

```ts
SyncOperation {
  id: string;
  userId: string;

  entityType: 'note' | 'task' | 'project' | 'canvas_session';
  entityId: string;

  operation: 'create' | 'update' | 'delete';

  payload: object;

  status: 'pending' | 'processing' | 'synced' | 'failed' | 'conflict';

  createdAt: Date;
  syncedAt?: Date;
}
```

---

## 14. Fluxos Principais

## 14.1. Criar nota rápida

1. Usuário acessa a captura rápida;
2. Digita pensamento;
3. Sistema salva localmente;
4. Nota nasce como pensamento solto;
5. Quando online, sincroniza com backend;
6. Usuário pode organizar depois.

## 14.2. Criar nota por áudio

1. Usuário clica em gravar áudio;
2. Sistema inicia gravação;
3. Usuário encerra gravação;
4. Sistema comprime áudio;
5. Sistema salva localmente;
6. Nota nasce com status de transcrição pendente;
7. Quando online, áudio é enviado para transcrição;
8. Transcrição é vinculada à nota;
9. Usuário edita se necessário;
10. Usuário decide manter ou apagar áudio original.

## 14.3. Converter nota em tarefa

1. Usuário abre uma nota;
2. Clica em converter em tarefa;
3. Sistema cria tarefa com base na nota;
4. Sistema mantém vínculo com nota original;
5. Sistema pergunta se a nota deve ser marcada como resolvida.

## 14.4. Criar tarefa avulsa

1. Usuário cria tarefa;
2. Não escolhe projeto;
3. Tarefa aparece no Kanban global;
4. Também aparece como tarefa avulsa;
5. Usuário pode vincular a projeto depois.

## 14.5. Criar lousa

1. Usuário cria nova sessão de lousa;
2. Define nome opcional;
3. Desenha livremente;
4. Sistema salva localmente com autosave;
5. Sessão pode ser vinculada a projeto;
6. Quando online, sincroniza JSON vetorial;
7. Usuário pode exportar como PNG.

## 14.6. Resolver conflito

1. Sistema detecta conflito entre versão local e servidor;
2. Item recebe status conflict;
3. Usuário visualiza versões;
4. Usuário escolhe manter local, manter servidor ou salvar as duas;
5. Sistema cria nova versão;
6. Status volta para synced após sincronização.

---

## 15. Alertas

## 15.1. Pensamentos soltos

Exemplo:

```text
Você tem 7 pensamentos soltos esperando organização.
```

## 15.2. Tarefas avulsas

```text
Você tem 4 tarefas sem projeto.
```

## 15.3. Áudios pendentes

```text
Você tem 2 áudios aguardando transcrição.
```

## 15.4. Conflitos

```text
Existem 3 itens com conflito de sincronização.
```

## 15.5. Lousas não sincronizadas

```text
A lousa "Arquitetura do app" foi salva neste dispositivo e ainda não foi sincronizada.
```

---

## 16. Roadmap

## Fase 1 — MVP Offline Pessoal

- Auth;
- PWA;
- IndexedDB;
- Projetos;
- Notas;
- Tarefas;
- Kanban global;
- Kanban por projeto;
- Lousa simples;
- Sessões de lousa;
- Áudio;
- Transcrição online;
- Alertas básicos;
- Sincronização;
- Versionamento;
- Resolução de conflitos pelo usuário.

## Fase 2 — Organização Inteligente

- Sugestão de projeto;
- Sugestão de tags;
- Sugestão de tipo da nota;
- Explicação da sugestão;
- Perfil de organização;
- Feedback do usuário;
- Busca semântica.

## Fase 3 — Canvas Inteligente

- Reconhecimento de círculo;
- Reconhecimento de retângulo;
- Reconhecimento de linha;
- Reconhecimento de setas;
- Caneta inteligente;
- Atalhos de teclado;
- Exportação SVG;
- Exportação PDF.

## Fase 4 — Metas

- Criar metas;
- Associar projetos;
- Associar tarefas;
- Progresso automático;
- Revisão semanal;
- Histórico de evolução.

## Fase 5 — Compartilhamento

- Compartilhar lousa;
- Compartilhar projeto;
- Link somente leitura;
- Comentários;
- Colaboração em tempo real.

---

## 17. Critérios de Aceite do MVP

## 17.1. Offline

- O usuário consegue criar nota sem internet;
- O usuário consegue criar tarefa sem internet;
- O usuário consegue desenhar em uma lousa sem internet;
- O usuário consegue gravar áudio sem internet;
- Dados ficam salvos localmente;
- Dados sincronizam quando a internet volta.

## 17.2. Notas

- O usuário consegue criar nota de texto;
- O usuário consegue criar nota por áudio;
- O áudio é comprimido;
- A transcrição é vinculada à nota;
- O usuário consegue editar a transcrição;
- O usuário consegue vincular nota a múltiplos projetos;
- O usuário consegue converter nota em tarefa.

## 17.3. Tarefas

- O usuário consegue criar tarefa sem projeto;
- O usuário consegue vincular tarefa a múltiplos projetos;
- O usuário consegue mover tarefa no Kanban;
- O usuário consegue ver Kanban global;
- O usuário consegue filtrar Kanban por projeto.

## 17.4. Lousa

- O usuário consegue criar sessão;
- O usuário consegue desenhar com caneta;
- O usuário consegue escolher cor;
- O usuário consegue escolher espessura;
- O usuário consegue desfazer;
- O usuário consegue refazer;
- O sistema salva em JSON vetorial;
- O usuário consegue exportar como PNG;
- O usuário consegue vincular lousa a projeto.

## 17.5. Sincronização

- O sistema mostra status de sincronização;
- O sistema detecta conflitos;
- O usuário consegue escolher entre versão local, versão do servidor ou salvar as duas;
- O sistema mantém versionamento dos principais dados.

---

## 18. Sugestão Inicial de Stack Técnica

## Frontend

- Angular;
- Angular PWA;
- Dexie.js para IndexedDB;
- Angular CDK Drag Drop;
- Konva.js para canvas;
- RxJS;
- Service Worker.

## Backend

- NestJS;
- PostgreSQL;
- Prisma;
- JWT;
- Storage para áudio;
- Fila de jobs para transcrição;
- Endpoints de sincronização;
- Tabelas de versionamento.

## Futuro

- IA para organização;
- Embeddings;
- Busca semântica;
- TWA para Android;
- WebSocket para colaboração.

---

## 19. Riscos e Cuidados

## 19.1. Escopo grande demais

O produto mistura notas, Kanban, canvas, áudio, offline e sincronização. O MVP precisa ser controlado.

## 19.2. Offline-first é complexo

Sincronização, conflitos e versionamento devem ser pensados desde o início.

## 19.3. Canvas pode consumir muito tempo

A primeira versão da lousa deve ser simples. Caneta inteligente fica para depois.

## 19.4. Áudio e transcrição podem gerar custos

É importante limitar duração e permitir exclusão do áudio original.

## 19.5. IA não deve entrar cedo demais

IA deve ser adicionada quando o núcleo estiver estável.

---

## 20. Definição Final do MVP

O MVP do Overthinking será uma aplicação pessoal, web e PWA, offline-first, que permite capturar pensamentos por texto e áudio, organizar notas e tarefas, usar Kanban global, criar projetos, desenhar em lousas digitais salvas em JSON vetorial, exportar lousas como PNG, sincronizar dados quando possível e preservar versões em caso de conflito.

O produto deve permitir liberdade total de captura, sem obrigar o usuário a classificar tudo no momento da criação.

> Overthinking deve tirar peso da mente do usuário, não adicionar mais uma obrigação de organização.

