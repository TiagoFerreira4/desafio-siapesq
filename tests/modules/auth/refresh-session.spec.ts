import { describe, expect, it } from "vitest";

import { InvalidRefreshTokenError } from "../../../src/modules/auth/application/errors/invalid-refresh-token-error.js";
import { RegisterUserUseCase } from "../../../src/modules/auth/application/use-cases/register-user.js";
import { RefreshSessionUseCase } from "../../../src/modules/auth/application/use-cases/refresh-session.js";
import {
  FakePasswordHasher,
  FakeRefreshTokenGenerator,
  FakeRefreshTokenHasher,
  FakeTokenService,
  InMemoryAuthUserRepository,
  InMemoryRefreshTokenRepository,
} from "./support/auth-test-doubles.js";

describe("RefreshSessionUseCase", () => {
  it("rotates the refresh token and returns a new auth session", async () => {
    const userRepository = new InMemoryAuthUserRepository();
    const refreshTokenRepository = new InMemoryRefreshTokenRepository();
    const refreshTokenGenerator = new FakeRefreshTokenGenerator();
    const refreshTokenHasher = new FakeRefreshTokenHasher();
    const registerUserUseCase = new RegisterUserUseCase({
      userRepository,
      passwordHasher: new FakePasswordHasher(),
      tokenService: new FakeTokenService(),
      refreshTokenGenerator,
      refreshTokenHasher,
      refreshTokenRepository,
      refreshTokenTtlInMs: 30 * 24 * 60 * 60 * 1000,
    });
    const refreshSessionUseCase = new RefreshSessionUseCase({
      userRepository,
      tokenService: new FakeTokenService(),
      refreshTokenGenerator,
      refreshTokenHasher,
      refreshTokenRepository,
      refreshTokenTtlInMs: 30 * 24 * 60 * 60 * 1000,
    });

    const initialSession = await registerUserUseCase.execute({
      email: "tiago@example.com",
      password: "123456",
    });

    const refreshedSession = await refreshSessionUseCase.execute({
      refreshToken: initialSession.refreshToken,
    });

    expect(refreshedSession.user.id).toBe(initialSession.user.id);
    expect(refreshedSession.token).toBe(`token:${initialSession.user.id}:tiago@example.com`);
    expect(refreshedSession.refreshToken).toBe("refresh-token-2");

    const storedRefreshToken = await refreshTokenRepository.findByUserId(initialSession.user.id);

    expect(storedRefreshToken?.tokenHash).toBe("hashed-refresh:refresh-token-2");
  });

  it("rejects an invalid refresh token", async () => {
    const refreshSessionUseCase = new RefreshSessionUseCase({
      userRepository: new InMemoryAuthUserRepository(),
      tokenService: new FakeTokenService(),
      refreshTokenGenerator: new FakeRefreshTokenGenerator(),
      refreshTokenHasher: new FakeRefreshTokenHasher(),
      refreshTokenRepository: new InMemoryRefreshTokenRepository(),
      refreshTokenTtlInMs: 30 * 24 * 60 * 60 * 1000,
    });

    await expect(
      refreshSessionUseCase.execute({
        refreshToken: "unknown-token",
      }),
    ).rejects.toBeInstanceOf(InvalidRefreshTokenError);
  });

  it("rejects an expired refresh token", async () => {
    const userRepository = new InMemoryAuthUserRepository();
    const refreshTokenRepository = new InMemoryRefreshTokenRepository();
    const refreshTokenHasher = new FakeRefreshTokenHasher();
    const user = await userRepository.create({
      email: "tiago@example.com",
      passwordHash: "hashed:123456",
    });

    await refreshTokenRepository.save({
      userId: user.id,
      tokenHash: await refreshTokenHasher.hash("expired-token"),
      expiresAt: new Date(Date.now() - 1_000),
    });

    const refreshSessionUseCase = new RefreshSessionUseCase({
      userRepository,
      tokenService: new FakeTokenService(),
      refreshTokenGenerator: new FakeRefreshTokenGenerator(),
      refreshTokenHasher,
      refreshTokenRepository,
      refreshTokenTtlInMs: 30 * 24 * 60 * 60 * 1000,
    });

    await expect(
      refreshSessionUseCase.execute({
        refreshToken: "expired-token",
      }),
    ).rejects.toBeInstanceOf(InvalidRefreshTokenError);
  });
});
