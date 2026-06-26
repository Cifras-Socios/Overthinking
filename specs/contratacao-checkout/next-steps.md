# Próximos passos — Contratação / Assinaturas

Backlog derivado da entrega da tela de contratação (checkout do Premium).
Ordenado por dependência e valor. Cada item tem objetivo, escopo e critério de pronto.

---

## P0 — Integração com gateway de pagamento real
**Por quê:** hoje o pagamento é simulado por `PaymentGatewayService` (mock). É o ponto único de troca.
**Escopo**
- Escolher provedor (Pagar.me / Mercado Pago / Stripe BR).
- **Tokenização no cliente** (gateway.js): o PAN/CVV deixa de passar pelo backend — o checkout envia só o token. Reduz escopo PCI.
- Implementar `PaymentGatewayService` real mantendo o contrato `createSubscription()`.
- Variáveis de ambiente (chaves pública/privada) + ambiente sandbox.
- Mapear erros do provedor → mensagens de recusa amigáveis.

**Pronto quando:** contratação real em sandbox cria assinatura, recusa real retorna 402, e o backend nunca recebe PAN.
**Arquivos:** `apps/api/src/modules/billing/payment-gateway.service.ts`, `apps/web/.../checkout.component.ts`, `.env.example`.
**Risco:** PCI / segredos. Não commitar chaves.

---

## P0 — Webhooks do gateway (estado da assinatura)
**Por quê:** sem webhooks, `Subscription.status` e `User.plan` não acompanham cobranças, falhas e cancelamentos feitos no provedor.
**Escopo**
- Endpoint `POST /api/billing/webhook` com verificação de assinatura do payload.
- Tratar eventos: pagamento aprovado, falha, assinatura cancelada, fim de trial.
- Atualizar `Subscription.status` (`active`/`past_due`/`canceled`) e sincronizar `User.plan`.
- Idempotência (dedupe por id do evento).

**Pronto quando:** eventos sandbox atualizam o status corretamente e são idempotentes.
**Depende de:** integração real (P0 acima).

---

## P1 — Expiração de trial e downgrade automático
**Por quê:** hoje a assinatura nasce `trialing` com `trialEndsAt = +7 dias`, mas nada acontece quando o trial vence.
**Escopo**
- Com gateway real: a primeira cobrança pós-trial vira `active` (via webhook).
- Fallback sem/atraso de gateway: job agendado que, ao passar `trialEndsAt` sem pagamento, marca `past_due` e rebaixa `User.plan` para `free`.
- Definir política de carência antes do downgrade.

**Pronto quando:** trial vencido sem pagamento rebaixa o usuário; com pagamento, ativa.
**Depende de:** P0 (webhooks) para o caminho feliz.

---

## P1 — Gestão de assinatura no app (área do usuário)
**Por quê:** o usuário não tem como ver/cancelar/trocar o plano depois de contratar.
**Escopo**
- Tela em `settings`: status da assinatura, fim do trial, próximo ciclo, valor, cartão (bandeira + last4).
- Ações: cancelar (fim de período), reativar, trocar cartão (re-tokenizar).
- Endpoints `GET /api/billing/subscription`, `POST /api/billing/cancel`, `PATCH /api/billing/payment-method`.

**Pronto quando:** usuário visualiza e cancela a própria assinatura, refletido no gateway.
**Depende de:** P0 (integração) para ações reais; UI pode começar com o mock.

---

## P2 — Gestão de assinaturas no admin
**Por quê:** o back-office (`apps/admin`) já lista usuários, mas não mostra dados de cobrança.
**Escopo**
- Na ficha do usuário: status da assinatura, histórico de cobranças, ações de suporte (conceder cortesia, cancelar).
- Endpoints admin correspondentes + guard de admin já existente.

**Pronto quando:** admin vê e opera a assinatura de um usuário.

---

## P2 — Recibos / faturas e e-mails transacionais
**Escopo**
- E-mail de boas-vindas + confirmação de contratação (início do trial).
- E-mail de cobrança aprovada / falha / fim de trial.
- (Opcional) PDF de fatura.

**Depende de:** P0 (webhooks para disparar nos eventos certos).

---

## P3 — Cobertura de testes E2E do fluxo de contratação
**Escopo**
- Playwright: landing → checkout → aprovação → dashboard; e caminho de recusa.
- E2E de API (supertest) para `POST /billing/checkout` cobrindo 201/402/409/400.
- Alinhar com o skill `area-coverage` para documentação do fluxo.

---

## Dívidas/limpezas conhecidas
- Usuários **premium pré-existentes** (seed) não têm `Subscription`. Decidir: script de backfill ou ignorar (atual).
- `PATCH /users/me/plan` troca o plano direto, **sem** passar por cobrança. Avaliar restringir a admin/uso interno para não furar o fluxo de billing.
- Preço do Premium está fixo em `PREMIUM_PRICE_CENTS = 990` no `BillingService`. Ao ter mais de um plano/preço, mover para uma tabela/config de planos.
