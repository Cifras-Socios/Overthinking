---
name: forgeflow
description: Ative o orchestrator ForgeFlow deste projeto.
---

# ForgeFlow

Quando o usuário digitar `forgeflow` ou `/forgeflow`:
1. Leia `./dev/forgeflow/project-state.json`.
2. Leia `./dev/forgeflow/planning.md`, `./dev/forgeflow/roadmap.md`, `./dev/forgeflow/decisions.md` e `./dev/forgeflow/questions.md`.
3. Continue a execução respeitando o estado atual e os agentes configurados.
4. Se precisar executar por terminal, use:
   - `forgeflow run --agent codex --task "<tarefa>"`
   - `forgeflow run --agent claude --task "<tarefa>"`
