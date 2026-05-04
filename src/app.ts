import Fastify from "fastify";

import { env } from "./config/env.js";
import type { AuthModuleOptions } from "./modules/auth/index.js";
import { registerAuthModule } from "./modules/auth/index.js";
import { isApplicationError } from "./shared/errors/application-error.js";

interface BuildAppOptions {
  auth?: AuthModuleOptions;
  logger?: boolean;
}

export async function buildApp(options: BuildAppOptions = {}) {
  const app = Fastify({
    logger: options.logger ?? env.NODE_ENV !== "test",
  });

  app.get("/health", async () => {
    return { status: "ok" };
  });

  await registerAuthModule(app, options.auth);

  app.setErrorHandler((error, request, reply) => {
    if (isApplicationError(error)) {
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
