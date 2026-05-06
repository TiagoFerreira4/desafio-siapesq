import Fastify from "fastify";

import { env } from "./config/env.js";
import type { AuthModuleOptions } from "./modules/auth/index.js";
import { registerAuthModule } from "./modules/auth/index.js";
import type { SpeciesModuleOptions } from "./modules/species/index.js";
import { registerSpeciesModule } from "./modules/species/index.js";
import { SpeciesDomainError } from "./modules/species/domain/errors/species-domain-error.js";
import { isApplicationError } from "./shared/errors/application-error.js";
import { toOpenApiSchema, registerApiDocs } from "./shared/http/openapi.js";
import { messageErrorResponseSchema } from "./shared/http/http-schemas.js";
import { z } from "zod";

interface BuildAppOptions {
  auth?: AuthModuleOptions;
  docs?: {
    enabled?: boolean;
  };
  logger?: boolean;
  species?: SpeciesModuleOptions;
}

interface FastifyValidationIssue {
  instancePath?: string;
  message?: string;
  params?: {
    missingProperty?: string;
  };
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

function isRequestValidationError(
  error: unknown,
): error is {
  statusCode: number;
  validation: FastifyValidationIssue[];
  validationContext?: string;
} {
  return (
    typeof error === "object" &&
    error !== null &&
    "statusCode" in error &&
    error.statusCode === 400 &&
    "validation" in error &&
    Array.isArray(error.validation)
  );
}

function toFieldErrorKey(issue: FastifyValidationIssue) {
  if (issue.params?.missingProperty) {
    return issue.params.missingProperty;
  }

  const pathSegments = issue.instancePath?.split("/").filter(Boolean) ?? [];

  if (pathSegments.length > 0) {
    return pathSegments.join(".");
  }

  return "root";
}

function toValidationIssues(error: {
  validation: FastifyValidationIssue[];
  validationContext?: string;
}) {
  const issues: Record<string, string[]> = {};

  for (const issue of error.validation) {
    const field = toFieldErrorKey(issue);
    const message = issue.message ?? "Valor inválido.";

    if (!issues[field]) {
      issues[field] = [];
    }

    issues[field].push(message);
  }

  return issues;
}

export async function buildApp(options: BuildAppOptions = {}) {
  const app = Fastify({
    logger: options.logger ?? env.NODE_ENV !== "test",
  });

  await registerApiDocs(app, {
    enabled: options.docs?.enabled ?? env.ENABLE_SWAGGER_UI,
  });

  app.get(
    "/health",
    {
      schema: {
        tags: ["Health"],
        summary: "Verifica se a API esta ativa",
        response: {
          200: toOpenApiSchema(
            z.object({
              status: z.literal("ok"),
            }),
            "output",
          ),
          500: toOpenApiSchema(messageErrorResponseSchema, "output"),
        },
      },
    },
    async () => {
      return { status: "ok" };
    },
  );

  await registerAuthModule(app, options.auth);
  await registerSpeciesModule(app, options.species);

  app.setErrorHandler((error, request, reply) => {
    if (isRequestValidationError(error)) {
      return reply.status(400).send({
        message: "Dados inválidos.",
        issues: toValidationIssues(error),
      });
    }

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
