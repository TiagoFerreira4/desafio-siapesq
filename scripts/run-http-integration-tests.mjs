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
const testSchema = "species_http_integration";
const testDatabaseUrl = new URL(baseDatabaseUrl);
const applicationSchema = testDatabaseUrl.searchParams.get("schema") ?? "public";

testDatabaseUrl.searchParams.set("schema", testSchema);

if (!/^[a-zA-Z0-9_]+$/.test(testSchema)) {
  throw new Error(`Nome de schema de teste invalido: "${testSchema}".`);
}

if (applicationSchema === testSchema) {
  throw new Error(
    `DATABASE_URL principal ja aponta para o schema de teste "${testSchema}". Abortado para evitar reset no banco errado.`,
  );
}

const sharedEnv = {
  ...process.env,
  DATABASE_URL: testDatabaseUrl.toString(),
  NODE_ENV: "test",
  TEST_DATABASE_SCHEMA: testSchema,
};

await withDatabaseClient(async (databaseClient) => {
  await resetTestSchema(databaseClient, testSchema);
  await databaseClient.query(`CREATE SCHEMA "${testSchema}"`);
});

try {
  runCommand("npx", ["prisma", "migrate", "deploy"], sharedEnv);
  runCommand(
    "npx",
    ["vitest", "run", "--config", "vitest.integration.config.ts"],
    sharedEnv,
  );
} finally {
  await withDatabaseClient(async (databaseClient) => {
    await resetTestSchema(databaseClient, testSchema);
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

async function withDatabaseClient(run) {
  const databaseClient = new Client({
    connectionString: baseDatabaseUrl,
  });

  await databaseClient.connect();

  try {
    return await run(databaseClient);
  } finally {
    await databaseClient.end();
  }
}

async function resetTestSchema(databaseClient, schema) {
  await databaseClient.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
}
