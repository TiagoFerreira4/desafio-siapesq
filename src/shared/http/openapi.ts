import fastifySwagger from "@fastify/swagger";
import fastifySwaggerUi from "@fastify/swagger-ui";
import type { FastifyInstance } from "fastify";
import { z } from "zod";

export interface RegisterApiDocsOptions {
  enabled?: boolean;
}

export function toOpenApiSchema(
  schema: z.ZodType,
  io: "input" | "output" = "input",
): Record<string, unknown> {
  return z.toJSONSchema(schema, {
    target: "openapi-3.0",
    io,
  }) as Record<string, unknown>;
}

export async function registerApiDocs(
  app: FastifyInstance,
  options: RegisterApiDocsOptions = {},
) {
  if (!options.enabled) {
    return;
  }

  await app.register(fastifySwagger, {
    openapi: {
      info: {
        title: "desafio-siapesq API",
        description: "Documentacao interativa para teste local da API.",
        version: "1.0.0",
      },
      tags: [
        {
          name: "Health",
          description: "Rotas de observabilidade basica da API.",
        },
        {
          name: "Auth",
          description: "Autenticacao e identificacao do usuario.",
        },
        {
          name: "Species",
          description: "Cadastro, consulta, busca e edicao de especies.",
        },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
          },
        },
      },
    },
  });

  await app.register(fastifySwaggerUi, {
    routePrefix: "/docs",
    staticCSP: true,
    uiConfig: {
      deepLinking: true,
      docExpansion: "list",
      persistAuthorization: true,
    },
  });
}
