import Fastify from "fastify";
import fastifyJwt from "@fastify/jwt";

import { env } from "./config/env.js";
import { buildAuthService, EmailAlreadyInUseError, InvalidCredentialsError } from "./modules/auth/auth-service.js";
import { loginSchema, registerSchema } from "./modules/auth/auth-schemas.js";
import type { UserRecord, UserRepository } from "./modules/users/user-repository.js";

interface BuildAppOptions {
  userRepository?: UserRepository;
  logger?: boolean;
}

interface AuthTokenPayload {
  sub: string;
  email: string;
}

function serializeUser(user: UserRecord) {
  return {
    id: user.id,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function buildApp(options: BuildAppOptions = {}) {
  const app = Fastify({
    logger: options.logger ?? env.NODE_ENV !== "test",
  });

  const userRepository =
    options.userRepository ??
    new (await import("./modules/users/prisma-user-repository.js")).PrismaUserRepository();
  const authService = buildAuthService(userRepository);

  await app.register(fastifyJwt, {
    secret: env.JWT_SECRET,
  });

  app.get("/health", async () => {
    return { status: "ok" };
  });

  app.post("/auth/register", async (request, reply) => {
    const parsedBody = registerSchema.safeParse(request.body);

    if (!parsedBody.success) {
      return reply.status(400).send({
        message: "Dados inválidos.",
        issues: parsedBody.error.flatten().fieldErrors,
      });
    }

    try {
      const user = await authService.register(parsedBody.data);
      const token = await reply.jwtSign({
        sub: user.id,
        email: user.email,
      });

      return reply.status(201).send({
        user: serializeUser(user),
        token,
      });
    } catch (error) {
      if (error instanceof EmailAlreadyInUseError) {
        return reply.status(409).send({ message: error.message });
      }

      throw error;
    }
  });

  app.post("/auth/login", async (request, reply) => {
    const parsedBody = loginSchema.safeParse(request.body);

    if (!parsedBody.success) {
      return reply.status(400).send({
        message: "Dados inválidos.",
        issues: parsedBody.error.flatten().fieldErrors,
      });
    }

    try {
      const user = await authService.login(parsedBody.data);
      const token = await reply.jwtSign({
        sub: user.id,
        email: user.email,
      });

      return reply.send({
        user: serializeUser(user),
        token,
      });
    } catch (error) {
      if (error instanceof InvalidCredentialsError) {
        return reply.status(401).send({ message: error.message });
      }

      throw error;
    }
  });

  app.get(
    "/me",
    {
      preHandler: [
        async (request) => {
          await request.jwtVerify();
        },
      ],
    },
    async (request) => {
      const user = request.user as AuthTokenPayload;

      return {
        user,
      };
    },
  );

  app.setErrorHandler((error, request, reply) => {
    request.log.error(error);

    return reply.status(500).send({
      message: "Erro interno do servidor.",
    });
  });

  return app;
}
