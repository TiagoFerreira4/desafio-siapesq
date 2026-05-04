import fastifyJwt from "@fastify/jwt";
import type { FastifyInstance } from "fastify";

import { env } from "../../config/env.js";
import type { AuthUserRepository } from "./application/auth-user-repository.js";
import type { PasswordHasher } from "./application/password-hasher.js";
import type { TokenService } from "./application/token-service.js";
import { AuthenticateUserUseCase } from "./application/use-cases/authenticate-user.js";
import { RegisterUserUseCase } from "./application/use-cases/register-user.js";
import { BcryptPasswordHasher } from "./infra/bcrypt-password-hasher.js";
import { FastifyJwtTokenService } from "./infra/fastify-jwt-token-service.js";
import { PrismaAuthUserRepository } from "./infra/prisma-auth-user-repository.js";
import { registerAuthRoutes } from "./http/auth-routes.js";

export interface AuthModuleOptions {
  passwordHasher?: PasswordHasher;
  tokenService?: TokenService;
  userRepository?: AuthUserRepository;
}

export async function registerAuthModule(
  app: FastifyInstance,
  options: AuthModuleOptions = {},
) {
  await app.register(fastifyJwt, {
    secret: env.JWT_SECRET,
  });

  const userRepository = options.userRepository ?? new PrismaAuthUserRepository();
  const passwordHasher = options.passwordHasher ?? new BcryptPasswordHasher(env.SALT_ROUNDS);
  const tokenService = options.tokenService ?? new FastifyJwtTokenService(app.jwt);

  const registerUserUseCase = new RegisterUserUseCase({
    userRepository,
    passwordHasher,
    tokenService,
  });

  const authenticateUserUseCase = new AuthenticateUserUseCase({
    userRepository,
    passwordHasher,
    tokenService,
  });

  await registerAuthRoutes(app, {
    authenticateUserUseCase,
    registerUserUseCase,
  });
}
