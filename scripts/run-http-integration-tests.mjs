import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { config } from "dotenv";
import { Client } from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

config({
  path: path.join(rootDir, ".env"),
});

const baseDatabaseUrl =
  process.env.DATABASE_URL ??
  "postgresql://postgres:postgres@localhost:5432/desafio_siapesq?schema=public";
const testDatabaseUrl = new URL(baseDatabaseUrl);
const applicationDatabaseName = testDatabaseUrl.pathname.replace(/^\//, "");
const testDatabaseName = `${applicationDatabaseName}_http_integration`;

testDatabaseUrl.pathname = `/${testDatabaseName}`;
testDatabaseUrl.searchParams.set("schema", "public");

if (!/^[a-zA-Z0-9_]+$/.test(testDatabaseName)) {
  throw new Error(`Nome de banco de teste invalido: "${testDatabaseName}".`);
}

if (applicationDatabaseName === testDatabaseName) {
  throw new Error(
    `DATABASE_URL principal ja aponta para o banco de teste "${testDatabaseName}". Abortado para evitar reset no banco errado.`,
  );
}

const sharedEnv = {
  ...process.env,
  DATABASE_URL: testDatabaseUrl.toString(),
  NODE_ENV: "test",
  TEST_DATABASE_NAME: testDatabaseName,
};

await withAdminDatabaseClient(async (databaseClient) => {
  await resetTestDatabase(databaseClient, testDatabaseName);
  await databaseClient.query(`CREATE DATABASE "${testDatabaseName}"`);
});

try {
  runCommand("npx", ["prisma", "migrate", "deploy"], sharedEnv);
  runCommand(
    "npx",
    ["vitest", "run", "--config", "vitest.integration.config.ts"],
    sharedEnv,
  );
} finally {
  await withAdminDatabaseClient(async (databaseClient) => {
    await resetTestDatabase(databaseClient, testDatabaseName);
  });
}

function runCommand(command, args, env) {
  const result = spawnSync(command, args, {
    cwd: rootDir,
    env,
    stdio: "inherit",
  });

  if (result.status !== 0) {
    throw new Error(`Falha ao executar: ${command} ${args.join(" ")}`);
  }
}

async function withAdminDatabaseClient(run) {
  const adminDatabaseUrl = new URL(baseDatabaseUrl);

  adminDatabaseUrl.pathname = "/postgres";
  adminDatabaseUrl.searchParams.set("schema", "public");

  const databaseClient = new Client({
    connectionString: adminDatabaseUrl.toString(),
  });

  await databaseClient.connect();

  try {
    return await run(databaseClient);
  } finally {
    await databaseClient.end();
  }
}

async function resetTestDatabase(databaseClient, databaseName) {
  await databaseClient.query(`DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`);
}
