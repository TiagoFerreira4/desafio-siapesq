# desafio-siapesq

API base em Fastify com:

- Vitest
- PostgreSQL
- Prisma
- Zod
- JWT + bcryptjs
- Open-Meteo

## Resumo

API REST para cadastro, consulta e analise de especies, com autenticacao JWT e enriquecimento de dados climaticos via Open-Meteo. Com Swagger UI para testar rotas.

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

5. Aplique as migrations pendentes:

```bash
npm run prisma:deploy
```

6. Inicie a API:

```bash
npm run dev
```

Se quiser testar tudo pela interface Swagger UI, habilite no `.env`:

```bash
ENABLE_SWAGGER_UI=true
```

Com a API rodando, abra `http://localhost:3333/docs`.

Se voce estiver desenvolvendo uma nova migration, continue usando:

```bash
npm run prisma:migrate -- --name <nome-da-migration>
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

Esse comando usa um banco dedicado de teste derivado de `DATABASE_URL`, aplica as migrations, executa apenas a suíte HTTP de integração e remove esse banco ao final. O banco principal da aplicação não é limpo nem resetado por esse fluxo.

## Dados Externos

O módulo `species` enriquece o cadastro com um snapshot meteorológico da Open-Meteo usando latitude e longitude. Quando a integração externa falha, a espécie ainda é persistida e o campo `weather` retorna `null`.

## Rotas

- `GET /health`
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `GET /me`
- `POST /species`
- `GET /species`
- `GET /species/search`
- `GET /species/by-category`
- `GET /species/statistics`
- `PATCH /species/:id`

## Species

Rotas protegidas:

- `POST /species`
- `PATCH /species/:id`

Rotas publicas:

- `GET /species`
- `GET /species/search`
- `GET /species/by-category`
- `GET /species/statistics`

Exemplo de payload para cadastro:

```json
{
  "commonName": "Lobo-guara",
  "scientificName": "Chrysocyon brachyurus",
  "category": "Mamifero",
  "latitude": -15.793889,
  "longitude": -47.882778
}
```

Exemplo de resposta:

```json
{
  "species": {
    "id": "b8f03390-e645-4f65-af2e-b1b1e1032781",
    "commonName": "Lobo-guara",
    "scientificName": "Chrysocyon brachyurus",
    "category": "mamifero",
    "location": {
      "latitude": -15.793889,
      "longitude": -47.882778
    },
    "registeredAt": "2026-05-06T12:48:57.432Z",
    "weather": {
      "capturedAt": "2026-05-06T12:45:00.000Z",
      "precipitation": 0,
      "relativeHumidity2m": 67,
      "temperature2m": 21.6,
      "weatherCode": 1,
      "windDirection10m": 91,
      "windSpeed10m": 15.5
    }
  }
}
```

Observacoes do modulo:

- `category` e normalizada para minusculo antes de persistir
- `weather` pode retornar `null` quando a Open-Meteo falha
- na edicao, latitude e longitude devem ser informadas juntas

## Swagger UI

Quando `ENABLE_SWAGGER_UI=true`, a aplicação expõe:

- `GET /docs`
- `GET /docs/json`

Fluxo sugerido para testar rotas protegidas:

1. abrir `/docs`
2. executar `POST /auth/register` ou `POST /auth/login`
3. copiar o token JWT retornado
4. usar o botão `Authorize`
5. testar `POST /species` e `PATCH /species/:id`
