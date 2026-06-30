# Spec — Tela de Contratação (Checkout) do Premium

## 1. Contexto
Hoje a landing tem dois cards de plano (Free / Premium), mas **ambos os CTAs apontam para `/auth/register`** e o plano não é propagado. O cadastro coleta nome/email/senha e cria sempre `plan=free`. Não existe nenhum modelo de assinatura/pagamento — `User.plan` é só uma string, e há um `PATCH /users/me/plan` que troca o plano direto.

A demanda: para quem escolhe **Premium**, substituir o cadastro por uma **tela de contratação** que, num único fluxo, coleta dados de conta + cartão + CPF, cria o usuário **e** registra a assinatura, com um ponto de integração isolado para um gateway de pagamento futuro.

## 2. Decisões de produto (validadas com o usuário)
- **Escopo:** só **Premium** passa pela contratação. **Free** mantém o cadastro simples atual (`/auth/register`), sem cartão.
- **Dados coletados:** conta (nome, email, senha) + cartão (titular, número, validade, CVV) + **CPF**.
- **Cobrança:** **trial de 7 dias**, sem cobrar na contratação. A assinatura nasce `trialing` com `trialEndsAt = agora + 7 dias`.
- **Pagamento (sem gateway real):** camada de pagamento **mock** que simula **dois cenários** — aprovação e recusa — de forma determinística (cartão de teste de recusa). Ponto de integração isolado para plugar o gateway depois.

## 3. Requisitos funcionais
- RF1 — CTA do card Premium na landing leva para `/checkout?plan=premium`.
- RF2 — Tela de contratação exibe resumo do pedido (Premium · R$9,90/mês · 7 dias grátis) e formulário em seções: Conta, Identidade (CPF), Cartão.
- RF3 — Validação de cliente: nome, email, senha (mín. 8) + confirmação, CPF (formato/dígitos), cartão (número/Luhn, validade futura, CVV).
- RF4 — Submit chama `POST /api/billing/checkout`. Em **sucesso**, cria usuário + assinatura + método de pagamento, autentica e vai para `/app/dashboard`. Em **recusa**, mostra banner de erro com o motivo e **não cria** a conta.
- RF5 — A assinatura é criada como `trialing`; `User.plan` é setado para `premium`.
- RF6 — O fluxo de pagamento é simulável nos dois cenários via cartão de teste de recusa.

## 4. Regras de negócio
- RN1 — Operação **atômica**: usuário, assinatura e método de pagamento são criados juntos (transação). Pagamento recusado ⇒ nada é persistido.
- RN2 — Email já em uso ⇒ erro 409 antes de tentar pagamento.
- RN3 — **Nunca** persistir número completo do cartão nem CVV. Guardar apenas bandeira, últimos 4 dígitos, validade, nome do titular e um token do provedor.
- RN4 — Trial = 7 dias; sem cobrança na contratação (gateway apenas autoriza/tokeniza o cartão).

## 5. Arquitetura técnica

### Banco (Prisma)
- `enum SubscriptionStatus { trialing active past_due canceled incomplete }`
- `model Subscription` — `id, userId, plan, status, trialEndsAt?, currentPeriodStart?, currentPeriodEnd?, amountCents, currency('BRL'), provider('mock'), providerSubscriptionId?, canceledAt?, createdAt, updatedAt`; relação 1–1 com User.
- `model PaymentMethod` — `id, userId, subscriptionId?, brand?, last4, holderName, expMonth, expYear, providerToken?, createdAt`.
- `User` ganha `cpf String?` e relações `subscription`, `paymentMethods`.
- Migration: `add_subscriptions_billing`.

### Backend (NestJS) — novo `BillingModule`
- `POST /api/billing/checkout` (público): valida `CheckoutSchema`, checa email, chama gateway (mock), e na aprovação cria User+Subscription+PaymentMethod numa `$transaction`, retorna `AuthResponse` (mesmo shape de login/register).
- `PaymentGatewayService` (mock): `createSubscription(input)` → `{ success, providerSubscriptionId, providerToken, brand, last4, declineReason? }`. Decisão determinística por cartão de teste (ex.: número terminando em `0002` ⇒ recusa; demais válidos ⇒ aprova). Interface isolada para troca futura.
- `AuthService` ganha método público `createSession(user)` para emitir tokens reusando a lógica existente.

### Schemas (`@overthinking/schemas`)
- Novo `billing.schema.ts`: `CardSchema`, `CheckoutSchema` (zod), `CheckoutDto`. Export no index.

### Frontend (Angular)
- `features/checkout/checkout.component.ts` (novo): resumo + formulário reativo, estados (loading/erro/validação), reuso do visual de `auth-card`.
- `app.routes.ts`: rota pública `/checkout`.
- `landing.component.ts`: CTA Premium → `/checkout?plan=premium`.
- `core/auth/auth.service.ts`: método `checkout(payload)` que posta e persiste a sessão (refatorando a gravação de tokens já usada no `login`).
- (Opcional) `packages/domain`: tipo `Subscription` e `cpf?` em `User`.
- Hint de "modo teste" do cartão de recusa exibido apenas quando `!environment.production`.

## 6. Riscos / Suposições
- **PCI/segurança:** o mock recebe PAN/CVV no servidor apenas para simulação; nunca persiste PAN/CVV. Integração real deve tokenizar o cartão no cliente (gateway.js) para PAN não passar pelo backend.
- Usuários premium pré-existentes (seed) não terão `Subscription`; aceitável no MVP — a assinatura passa a existir só via checkout daqui pra frente.
- `User.plan` continua sendo a flag que libera features (PlanService já lê `user.plan`); `Subscription` é o registro de cobrança. Mantidos em sincronia no checkout.

## 7. Plano de QA (resumo)
- Positivo: checkout Premium com cartão válido ⇒ conta + assinatura `trialing` + login + dashboard.
- Negativo: cartão de recusa ⇒ erro, nenhuma persistência; email duplicado ⇒ 409; validações de campo.
- Borda: CPF inválido, validade vencida, número inválido (Luhn), navegar sem `plan=premium`.
- Regressão: cadastro Free e login intactos.
- Unit BE: gateway aprova/recusa; service não persiste em recusa.
