import Fastify from "fastify";

import { env } from "./config/env.js";
import type { AuthModuleOptions } from "./modules/auth/index.js";
import { registerAuthModule } from "./modules/auth/index.js";
import type { SpeciesModuleOptions } from "./modules/species/index.js";
import { registerSpeciesModule } from "./modules/species/index.js";
import { SpeciesDomainError } from "./modules/species/domain/errors/species-domain-error.js";
import { isApplicationError } from "./shared/errors/application-error.js";

interface BuildAppOptions {
  auth?: AuthModuleOptions;
  logger?: boolean;
  species?: SpeciesModuleOptions;
}

function hasHttpStatusCode(error: unknown): error is { message: string; statusCode: number } {
  return (
    typeof error === "object" &&
    error !== null &&
    "statusCode" in error &&
    typeof error.statusCode === "number" &&
    "message" in error &&
    typeof error.message === "string"
  );
}

export async function buildApp(options: BuildAppOptions = {}) {
  const app = Fastify({
    logger: options.logger ?? env.NODE_ENV !== "test",
  });

  app.get("/health", async () => {
    return { status: "ok" };
  });

  await registerAuthModule(app, options.auth);
  await registerSpeciesModule(app, options.species);

  app.setErrorHandler((error, request, reply) => {
    if (isApplicationError(error)) {
      return reply.status(error.statusCode).send({
        message: error.message,
      });
    }

    if (error instanceof SpeciesDomainError) {
      return reply.status(400).send({
        message: error.message,
      });
    }

    if (hasHttpStatusCode(error)) {
      return reply.status(error.statusCode).send({
        message: error.message,
      });
    }

    request.log.error(error);

    return reply.status(500).send({
      message: "Erro interno do servidor.",
    });
  });

  return app;
}
