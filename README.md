# desafio-siapesq

API base em Fastify com:

- Vitest
- PostgreSQL
- Prisma
- Zod
- JWT + bcryptjs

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

## Rotas

- `GET /health`
- `POST /auth/register`
- `POST /auth/login`
- `GET /me`
