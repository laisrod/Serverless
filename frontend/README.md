# Expenses Tracker Frontend

Frontend moderno para o backend serverless de despesas (Lambda + API Gateway + DynamoDB + Cognito + S3), com React 19, TypeScript estrito, Amplify e TanStack Query.

## Stack e decisões arquiteturais

- **React 19 + Vite**: build rápido, DX simples, excelente para SPA com foco em performance.
- **AWS Amplify Gen 2 (cliente)**: integração segura com Cognito e camada AWS no frontend sem boilerplate excessivo.
- **TanStack Query v5**: cache, invalidação, mutações e optimistic update; melhor adequação para sincronização de dados remotos que state managers genéricos.
- **React Hook Form + Zod**: validação tipada e alinhada com backend.
- **Tailwind CSS**: UI moderna, responsiva e mobile-first.
- **Zustand (mínimo)**: estado global apenas de autenticação, evitando sobrecarga no app.

### Trade-offs

- **Amplify vs SDK Cognito manual**: Amplify reduz fricção e padroniza integração; o SDK manual oferece controle fino, mas com maior custo de manutenção.
- **TanStack Query vs SWR**: ambos são bons, mas Query oferece melhor orquestração de mutações complexas e invalidação explícita para CRUD.

## Arquitetura full-stack

```text
[React Frontend]
    |  (JWT via Amplify Auth)
    v
[Cognito User Pool]  --->  [API Gateway REST]
                                |
                                v
                             [Lambdas]
                                |
                        +-------+-------+
                        |               |
                        v               v
                    [DynamoDB]        [S3]
```

## Estrutura de pastas

- `src/components/` componentes reutilizáveis
- `src/pages/` páginas da aplicação
- `src/hooks/` hooks de auth e dados
- `src/lib/` configuração Amplify, cliente API, query client
- `src/types/` tipos de domínio
- `src/schemas/` schemas Zod
- `tests/` testes unitários/integration de componentes

## Configuração local

### Pré-requisitos

- Node.js 20+
- npm 10+
- Backend serverless disponível (local ou AWS)

### Instalação

```bash
npm install
```

### Variáveis de ambiente

Copie `.env.example` para `.env` e ajuste:

```bash
cp .env.example .env
```

`VITE_API_BASE_URL` deve apontar para sua API:

- AWS: `https://{apiId}.execute-api.{region}.amazonaws.com/dev`
- Local: `http://localhost:3000/dev`

### Amplify

Preencha `amplifyconfiguration.json` com os valores reais de Cognito/API/S3.

Opções:

- `amplify pull` (se projeto Amplify já existe)
- edição manual do arquivo para ambiente local/dev

## Executar aplicação

```bash
npm run dev
```

Abra [http://localhost:5173](http://localhost:5173)

## Fluxo funcional

- `/login`: autenticação Cognito
- `/signup`: cadastro
- `/expenses`: listagem com paginação/filtros
- `/expenses/new`: criação de despesa
- `/expenses/:id`: edição + upload de recibo

## Testes e qualidade

```bash
npm run lint
npm test
```

Cobertura e regras mantidas com Jest + React Testing Library + ESLint + Prettier.

## Deploy

### Amplify Hosting

1. Conectar repositório no Amplify Console
2. Configurar variáveis (`VITE_API_BASE_URL`)
3. Build command: `npm ci && npm run build`
4. Publish directory: `dist`

### Vercel / Netlify

- Build: `npm run build`
- Output: `dist`
- Definir `VITE_API_BASE_URL`
- Garantir CORS no API Gateway para domínio frontend

## Segurança e performance

- Tokens obtidos por Amplify Auth e enviados apenas no header Authorization.
- Nenhum segredo sensível embutido no código cliente.
- Lazy loading de rotas (`React.lazy`) para reduzir bundle inicial.
- Caching e invalidação inteligente com TanStack Query.
- Componentes acessíveis com labels e estados de loading/erro.
- Dark mode e layout responsivo para UX moderna.

## Troubleshooting

- **401 Unauthorized**: confira `userPoolId/clientId` e se está usando Access Token válido.
- **CORS error**: revise CORS do API Gateway e origem do frontend.
- **Upload falhando**: valide `content-type` do arquivo e permissões S3 no backend.
- **Sem dados na lista**: confirme `VITE_API_BASE_URL` e JWT no request.
