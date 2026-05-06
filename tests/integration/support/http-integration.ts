import { afterAll, afterEach, beforeEach } from "vitest";

import { buildApp } from "../../../src/app.js";
import { prisma } from "../../../src/lib/prisma.js";
import type { CurrentWeatherSnapshotProvider } from "../../../src/modules/external-data/index.js";

const appsToClose: Array<Awaited<ReturnType<typeof buildApp>>> = [];
const expectedTestDatabaseName = process.env.TEST_DATABASE_NAME;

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

export async function makeHttpIntegrationApp(options: {
  weatherSnapshotProvider?: CurrentWeatherSnapshotProvider;
} = {}) {
  const app = await buildApp({
    logger: false,
    species: {
      weatherSnapshotProvider: options.weatherSnapshotProvider,
    },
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

  await prisma.authRefreshToken.deleteMany();
  await prisma.species.deleteMany();
  await prisma.user.deleteMany();
}

async function assertSafeTestDatabase() {
  if (process.env.NODE_ENV !== "test") {
    throw new Error("Os testes de integracao HTTP so podem resetar banco com NODE_ENV=test.");
  }

  if (!expectedTestDatabaseName) {
    throw new Error("TEST_DATABASE_NAME nao foi definido para a suite de integracao HTTP.");
  }

  const configuredDatabaseUrl = process.env.DATABASE_URL;

  if (!configuredDatabaseUrl) {
    throw new Error("DATABASE_URL nao foi definido para a suite de integracao HTTP.");
  }

  const configuredDatabaseName = new URL(configuredDatabaseUrl).pathname.replace(/^\//, "");

  if (configuredDatabaseName !== expectedTestDatabaseName) {
    throw new Error(
      `Reset bloqueado: DATABASE_URL aponta para banco "${configuredDatabaseName || "sem-banco"}", esperado "${expectedTestDatabaseName}".`,
    );
  }
}
