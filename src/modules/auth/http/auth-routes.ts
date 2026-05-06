import type { FastifyInstance } from "fastify";

import type { AuthenticatedUserPayload } from "../../../shared/auth/authenticated-user-payload.js";
import type { AuthenticateUserUseCase } from "../application/use-cases/authenticate-user.js";
import type { RefreshSessionUseCase } from "../application/use-cases/refresh-session.js";
import type { RegisterUserUseCase } from "../application/use-cases/register-user.js";
import { toAuthResponse } from "./auth-presenter.js";
import {
  loginRouteSchema,
  loginSchema,
  meRouteSchema,
  refreshSessionRouteSchema,
  refreshSessionSchema,
  registerRouteSchema,
  registerSchema,
} from "./auth-schemas.js";

interface RegisterAuthRoutesOptions {
  authenticateUserUseCase: AuthenticateUserUseCase;
  refreshSessionUseCase: RefreshSessionUseCase;
  registerUserUseCase: RegisterUserUseCase;
}

export async function registerAuthRoutes(
  app: FastifyInstance,
  options: RegisterAuthRoutesOptions,
) {
  app.post("/auth/register", { schema: registerRouteSchema }, async (request, reply) => {
    const parsedBody = registerSchema.safeParse(request.body);

    if (!parsedBody.success) {
      return reply.status(400).send({
        message: "Dados inválidos.",
        issues: parsedBody.error.flatten().fieldErrors,
      });
    }

    const result = await options.registerUserUseCase.execute(parsedBody.data);

    return reply.status(201).send(toAuthResponse(result));
  });

  app.post("/auth/login", { schema: loginRouteSchema }, async (request, reply) => {
    const parsedBody = loginSchema.safeParse(request.body);

    if (!parsedBody.success) {
      return reply.status(400).send({
        message: "Dados inválidos.",
        issues: parsedBody.error.flatten().fieldErrors,
      });
    }

    const result = await options.authenticateUserUseCase.execute(parsedBody.data);

    return reply.send(toAuthResponse(result));
  });

  app.post("/auth/refresh", { schema: refreshSessionRouteSchema }, async (request, reply) => {
    const parsedBody = refreshSessionSchema.safeParse(request.body);

    if (!parsedBody.success) {
      return reply.status(400).send({
        message: "Dados inválidos.",
        issues: parsedBody.error.flatten().fieldErrors,
      });
    }

    const result = await options.refreshSessionUseCase.execute(parsedBody.data);

    return reply.send(toAuthResponse(result));
  });

  app.get(
    "/me",
    {
      schema: meRouteSchema,
      preHandler: [
        async (request) => {
          await request.jwtVerify();
        },
      ],
    },
    async (request) => {
      return {
        user: request.user as AuthenticatedUserPayload,
      };
    },
  );
}
