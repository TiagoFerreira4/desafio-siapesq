# desafio-siapesq

API base em Fastify com:

- Vitest
- PostgreSQL
- Prisma
- Zod
- JWT + bcryptjs

## Arquitetura

O projeto está organizado como um monólito modular por feature:

```text
src/
  app.ts
  server.ts
  shared/
  modules/
    auth/
      application/
      infra/
      http/
    species/
      domain/
      application/
      infra/
      http/
    external-data/
      application/
      infra/
```

Diretrizes atuais:

- `app.ts` faz apenas composição da aplicação
- `application` concentra casos de uso e contratos
- `infra` contém Prisma e adaptadores concretos
- `http` concentra rotas, validação e serialização
- `external-data` já existe como ponto de expansão para integrações públicas

## Setup

1. Instale dependências:

```bash
npm install
```

2. Suba o PostgreSQL:

```bash
docker compose up -d
```

3. Crie o arquivo `.env` a partir do `.env.example`.

4. Gere o client do Prisma:

```bash
npm run prisma:generate
```

5. Rode a migration inicial:

```bash
npm run prisma:migrate -- --name init
```

6. Inicie a API:

```bash
npm run dev
```

## Testes

Para rodar a suíte de testes:

```bash
npm test
```

Para rodar a suíte de integração HTTP com Prisma/PostgreSQL real:

```bash
npm run test:http:integration
```

Esse comando usa um schema dedicado de teste no mesmo Postgres configurado em `DATABASE_URL`, aplica as migrations, executa apenas a suíte HTTP de integração e remove o schema de teste ao final. O schema principal da aplicação não é limpo nem resetado por esse fluxo.

## Rotas

- `GET /health`
- `POST /auth/register`
- `POST /auth/login`
- `GET /me`
