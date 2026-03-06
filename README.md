# Expenses Serverless API

API RESTful serverless para gerenciamento de despesas pessoais por usuário autenticado, usando AWS Lambda + API Gateway + DynamoDB + S3 + Cognito + Node.js/TypeScript.

## Overview

- **Domínio**: CRUD de despesas (`expenses`) com recibo opcional.
- **Auth**: JWT com AWS Cognito User Pool.
- **Persistência**: DynamoDB multi-tenant (`PK=userId`, `SK=id`).
- **Upload de recibo**: endpoint gera URL assinada do S3 (presigned URL), depois atualiza `receiptUrl` no item.
- **Qualidade**: TDD com Jest, linting com ESLint, formatação com Prettier, hook pre-commit com Husky.
- **DevOps**: IaC com Serverless Framework + CI/CD com GitHub Actions.

## Arquitetura

```mermaid
flowchart LR
  Client[Client/Postman/Web App]
  APIGW[API Gateway REST]
  Cognito[Cognito User Pool]
  Lambda[Lambda Handlers TS]
  DDB[(DynamoDB Expenses)]
  S3[(S3 Receipts)]
  CW[CloudWatch Logs]

  Client --> APIGW
  APIGW --> Cognito
  APIGW --> Lambda
  Lambda --> DDB
  Lambda --> S3
  Lambda --> CW
```

### Decisões sênior (trade-offs)

- **Cognito vs API Key**: Cognito foi escolhido por segurança e escalabilidade (tokens por usuário), enquanto API Key é insuficiente para auth por identidade.
- **Presigned URL vs upload binário direto no Lambda**: presigned reduz custo/latência e evita payloads grandes no Lambda.
- **DynamoDB On-Demand**: simplifica capacity planning e escala automática em cenários de carga variável.
- **Defesa em profundidade**: API Gateway valida auth, e os handlers também validam JWT para reduzir risco de bypass acidental em integrações futuras.

## Estrutura de pastas

- `src/handlers`: funções Lambda (uma responsabilidade por endpoint).
- `src/lib`: utilidades (auth, validação, http, paginação, DI e serviços).
- `src/models`: interfaces e tipos de domínio.
- `src/repositories`: acesso a dados DynamoDB.
- `tests/unit`: testes unitários.
- `tests/integration`: testes de integração entre handlers (com mocks).
- `.github/workflows`: pipeline CI/CD.

## Modelo de dados

Tabela DynamoDB `expenses`:

- **PK**: `userId` (multi-tenant por usuário)
- **SK**: `id` (UUID)
- Campos: `description`, `amount`, `date`, `category`, `receiptUrl?`, `createdAt`, `updatedAt`
- **GSI1**:
  - `gsi1pk = userId#category`
  - `gsi1sk = date`
  - usado para consultas eficientes por categoria e data

## Endpoints REST

Todos protegidos por Cognito, exceto health check.

- `GET /health`
- `POST /expenses`
- `GET /expenses?limit=10&nextToken=...&category=Food&date=2026-03-06`
- `GET /expenses/{id}`
- `PUT /expenses/{id}`
- `DELETE /expenses/{id}`
- `POST /expenses/{id}/receipt`

### Exemplos com curl

> Defina token válido do Cognito em `TOKEN`.

Criar despesa:

```bash
curl -X POST "$API_URL/expenses" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Almoço",
    "amount": 42.50,
    "date": "2026-03-06T12:00:00.000Z",
    "category": "Food"
  }'
```

Listar com paginação/filtros:

```bash
curl "$API_URL/expenses?limit=10&category=Food&date=2026-03" \
  -H "Authorization: Bearer $TOKEN"
```

Gerar upload de recibo:

```bash
curl -X POST "$API_URL/expenses/$EXPENSE_ID/receipt" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"fileName":"receipt.png","contentType":"image/png"}'
```

Depois faça PUT no `uploadUrl` retornado para enviar o arquivo diretamente ao S3.

## Setup local

### Pré-requisitos

- Node.js 20+
- npm 10+
- AWS CLI configurado (`aws configure`)
- Conta AWS com permissões para Lambda, API Gateway, IAM, DynamoDB, S3, Cognito, CloudFormation

### Instalação

```bash
npm install
npm run prepare
```

### Variáveis de ambiente

Não use `.env` com segredos no repositório. As variáveis são gerenciadas no `serverless.yml` e no ambiente AWS:

- `EXPENSES_TABLE_NAME`
- `RECEIPTS_BUCKET_NAME`
- `COGNITO_USER_POOL_ID`
- `COGNITO_CLIENT_ID`

## Deploy com Serverless

```bash
npx serverless deploy --stage dev --region us-east-1
```

Após deploy, capture os outputs da stack e configure seu client/teste com a URL da API.

## Cognito setup (fluxo simples)

O `serverless deploy` cria User Pool e Client. Para testar:

1. Crie usuário no User Pool (console AWS ou CLI).
2. Confirme o usuário e defina senha.
3. Execute autenticação (`InitiateAuth`) para obter Access Token.
4. Use o token no header `Authorization: Bearer <token>`.

## Qualidade e TDD

### Testes

```bash
npm test
```

- Estratégia: testes unitários + integração (mocks SDK/dependencies).
- Objetivo: cobertura global acima de 80%.

### Lint e formatação

```bash
npm run lint
npm run format
```

- ESLint com regras TS e plugin de segurança.
- Prettier para padronização.
- Husky + lint-staged no pre-commit.

## CI/CD (GitHub Actions)

Arquivo: `.github/workflows/ci-cd.yml`

Fluxo:

1. Em qualquer push/PR: `npm ci` -> `npm run lint` -> `npm test`
2. Em push para `main`: deploy automático via `serverless deploy --stage prod`

Secrets esperados no GitHub:

- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_REGION`

## Segurança, escalabilidade e performance

- **Segurança**
  - IAM mínimo por ação/recurso.
  - JWT Cognito em endpoints privados.
  - Zod para validação forte de payload/query.
  - Bucket S3 com bloqueio de acesso público.
- **Escalabilidade**
  - DynamoDB on-demand.
  - Multi-tenant por `userId`.
  - Paginação com `limit` + `nextToken`.
- **Performance**
  - Índice GSI para consulta por categoria/data.
  - Lambdas com bundle e minify via esbuild.
  - `provisionedConcurrency` no endpoint de criação para reduzir cold start em hot path.

## Alinhamento Agile/DevOps

- Entrega iterativa com IaC versionado.
- Pipeline automatizado para reduzir lead time e falha manual.
- Testes automatizados como gate de qualidade.
- Design modular com DI para evolução contínua e refactor seguro.

## Troubleshooting

- **401 Unauthorized**
  - Verifique se token é Access Token válido do User Pool/Client corretos.
- **403 no upload S3**
  - Confirme se fez `PUT` no `uploadUrl` com `Content-Type` compatível.
- **Validation error (400)**
  - Confira formato ISO da data e campos obrigatórios.
- **Erro no deploy**
  - Verifique credenciais AWS, região e limites de recursos.
- **Falha em CI deploy**
  - Confirme secrets AWS no repositório e permissões do IAM user/role.
