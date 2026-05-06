import { describe, expect, it } from "vitest";

import { EmailAlreadyInUseError } from "../../../src/modules/auth/application/errors/email-already-in-use-error.js";
import { RegisterUserUseCase } from "../../../src/modules/auth/application/use-cases/register-user.js";
import {
  FakePasswordHasher,
  FakeRefreshTokenGenerator,
  FakeRefreshTokenHasher,
  FakeTokenService,
  InMemoryAuthUserRepository,
  InMemoryRefreshTokenRepository,
} from "./support/auth-test-doubles.js";

describe("RegisterUserUseCase", () => {
  it("creates a new user and returns a token", async () => {
    const userRepository = new InMemoryAuthUserRepository();
    const refreshTokenRepository = new InMemoryRefreshTokenRepository();
    const useCase = new RegisterUserUseCase({
      userRepository,
      passwordHasher: new FakePasswordHasher(),
      tokenService: new FakeTokenService(),
      refreshTokenGenerator: new FakeRefreshTokenGenerator(),
      refreshTokenHasher: new FakeRefreshTokenHasher(),
      refreshTokenRepository,
      refreshTokenTtlInMs: 30 * 24 * 60 * 60 * 1000,
    });

    const result = await useCase.execute({
      email: "tiago@example.com",
      password: "123456",
    });

    expect(result.user.email).toBe("tiago@example.com");
    expect(result.user.passwordHash).toBe("hashed:123456");
    expect(result.token).toBe(`token:${result.user.id}:tiago@example.com`);
    expect(result.refreshToken).toBe("refresh-token-1");

    const storedRefreshToken = await refreshTokenRepository.findByUserId(result.user.id);

    expect(storedRefreshToken?.tokenHash).toBe("hashed-refresh:refresh-token-1");
  });

  it("rejects duplicated e-mail", async () => {
    const userRepository = new InMemoryAuthUserRepository();
    const useCase = new RegisterUserUseCase({
      userRepository,
      passwordHasher: new FakePasswordHasher(),
      tokenService: new FakeTokenService(),
      refreshTokenGenerator: new FakeRefreshTokenGenerator(),
      refreshTokenHasher: new FakeRefreshTokenHasher(),
      refreshTokenRepository: new InMemoryRefreshTokenRepository(),
      refreshTokenTtlInMs: 30 * 24 * 60 * 60 * 1000,
    });

    await useCase.execute({
      email: "tiago@example.com",
      password: "123456",
    });

    await expect(
      useCase.execute({
        email: "tiago@example.com",
        password: "123456",
      }),
    ).rejects.toBeInstanceOf(EmailAlreadyInUseError);
  });
});
