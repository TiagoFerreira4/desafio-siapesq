import fastifyJwt from "@fastify/jwt";
import type { FastifyInstance } from "fastify";

import { env } from "../../config/env.js";
import { parseDurationToMilliseconds } from "../../shared/support/duration.js";
import type { RefreshTokenGenerator } from "./application/refresh-token-generator.js";
import type { RefreshTokenHasher } from "./application/refresh-token-hasher.js";
import type { RefreshTokenRepository } from "./application/refresh-token-repository.js";
import type { AuthUserRepository } from "./application/auth-user-repository.js";
import type { PasswordHasher } from "./application/password-hasher.js";
import type { TokenService } from "./application/token-service.js";
import { AuthenticateUserUseCase } from "./application/use-cases/authenticate-user.js";
import { RefreshSessionUseCase } from "./application/use-cases/refresh-session.js";
import { RegisterUserUseCase } from "./application/use-cases/register-user.js";
import { BcryptPasswordHasher } from "./infra/bcrypt-password-hasher.js";
import { CryptoRefreshTokenGenerator } from "./infra/crypto-refresh-token-generator.js";
import { FastifyJwtTokenService } from "./infra/fastify-jwt-token-service.js";
import { PrismaAuthUserRepository } from "./infra/prisma-auth-user-repository.js";
import { PrismaRefreshTokenRepository } from "./infra/prisma-refresh-token-repository.js";
import { Sha256RefreshTokenHasher } from "./infra/sha256-refresh-token-hasher.js";
import { registerAuthRoutes } from "./http/auth-routes.js";

export interface AuthModuleOptions {
  passwordHasher?: PasswordHasher;
  refreshTokenGenerator?: RefreshTokenGenerator;
  refreshTokenHasher?: RefreshTokenHasher;
  refreshTokenRepository?: RefreshTokenRepository;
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
  const refreshTokenGenerator =
    options.refreshTokenGenerator ?? new CryptoRefreshTokenGenerator();
  const refreshTokenHasher = options.refreshTokenHasher ?? new Sha256RefreshTokenHasher();
  const refreshTokenRepository =
    options.refreshTokenRepository ?? new PrismaRefreshTokenRepository();
  const refreshTokenTtlInMs = parseDurationToMilliseconds(env.REFRESH_TOKEN_TTL);
  const tokenService = options.tokenService ?? new FastifyJwtTokenService(app.jwt, env.ACCESS_TOKEN_TTL);

  const registerUserUseCase = new RegisterUserUseCase({
    userRepository,
    passwordHasher,
    tokenService,
    refreshTokenGenerator,
    refreshTokenHasher,
    refreshTokenRepository,
    refreshTokenTtlInMs,
  });

  const authenticateUserUseCase = new AuthenticateUserUseCase({
    userRepository,
    passwordHasher,
    tokenService,
    refreshTokenGenerator,
    refreshTokenHasher,
    refreshTokenRepository,
    refreshTokenTtlInMs,
  });

  const refreshSessionUseCase = new RefreshSessionUseCase({
    userRepository,
    tokenService,
    refreshTokenGenerator,
    refreshTokenHasher,
    refreshTokenRepository,
    refreshTokenTtlInMs,
  });

  await registerAuthRoutes(app, {
    authenticateUserUseCase,
    refreshSessionUseCase,
    registerUserUseCase,
  });
}
