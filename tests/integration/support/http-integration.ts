import { afterAll, afterEach, beforeEach } from "vitest";

import { buildApp } from "../../../src/app.js";
import { prisma } from "../../../src/lib/prisma.js";

const appsToClose: Array<Awaited<ReturnType<typeof buildApp>>> = [];
const expectedTestSchema = process.env.TEST_DATABASE_SCHEMA;

export function registerHttpIntegrationHooks() {
  beforeEach(async () => {
    await clearDatabase();
  });

  afterEach(async () => {
    await Promise.all(appsToClose.splice(0).map((app) => app.close()));
  });

  afterAll(async () => {
    await clearDatabase();
    await prisma.$disconnect();
  });
}

export async function makeHttpIntegrationApp() {
  const app = await buildApp({
    logger: false,
  });

  appsToClose.push(app);

  return app;
}

export async function authenticateHttpRequest(
  app: Awaited<ReturnType<typeof buildApp>>,
  email = "species-http-integration@example.com",
) {
  const response = await app.inject({
    method: "POST",
    url: "/auth/register",
    payload: {
      email,
      password: "123456",
    },
  });

  return response.json().token as string;
}

async function clearDatabase() {
  await assertSafeTestDatabase();

  await prisma.species.deleteMany();
  await prisma.user.deleteMany();
}

async function assertSafeTestDatabase() {
  if (process.env.NODE_ENV !== "test") {
    throw new Error("Os testes de integracao HTTP so podem resetar banco com NODE_ENV=test.");
  }

  if (!expectedTestSchema) {
    throw new Error("TEST_DATABASE_SCHEMA nao foi definido para a suite de integracao HTTP.");
  }

  const configuredDatabaseUrl = process.env.DATABASE_URL;

  if (!configuredDatabaseUrl) {
    throw new Error("DATABASE_URL nao foi definido para a suite de integracao HTTP.");
  }

  const configuredSchema = new URL(configuredDatabaseUrl).searchParams.get("schema");

  if (configuredSchema !== expectedTestSchema) {
    throw new Error(
      `Reset bloqueado: DATABASE_URL aponta para schema "${configuredSchema ?? "sem-schema"}", esperado "${expectedTestSchema}".`,
    );
  }

}
