import { describe, expect, it } from "vitest";

import { InvalidCredentialsError } from "../../../src/modules/auth/application/errors/invalid-credentials-error.js";
import { AuthenticateUserUseCase } from "../../../src/modules/auth/application/use-cases/authenticate-user.js";
import {
  FakePasswordHasher,
  FakeRefreshTokenGenerator,
  FakeRefreshTokenHasher,
  FakeTokenService,
  InMemoryAuthUserRepository,
  InMemoryRefreshTokenRepository,
} from "./support/auth-test-doubles.js";

describe("AuthenticateUserUseCase", () => {
  it("authenticates a user and returns a token", async () => {
    const userRepository = new InMemoryAuthUserRepository();
    const passwordHasher = new FakePasswordHasher();
    const refreshTokenRepository = new InMemoryRefreshTokenRepository();
    const useCase = new AuthenticateUserUseCase({
      userRepository,
      passwordHasher,
      tokenService: new FakeTokenService(),
      refreshTokenGenerator: new FakeRefreshTokenGenerator(),
      refreshTokenHasher: new FakeRefreshTokenHasher(),
      refreshTokenRepository,
      refreshTokenTtlInMs: 30 * 24 * 60 * 60 * 1000,
    });

    await userRepository.create({
      email: "tiago@example.com",
      passwordHash: await passwordHasher.hash("123456"),
    });

    const result = await useCase.execute({
      email: "tiago@example.com",
      password: "123456",
    });

    expect(result.user.email).toBe("tiago@example.com");
    expect(result.token).toBe(`token:${result.user.id}:tiago@example.com`);
    expect(result.refreshToken).toBe("refresh-token-1");

    const storedRefreshToken = await refreshTokenRepository.findByUserId(result.user.id);

    expect(storedRefreshToken?.tokenHash).toBe("hashed-refresh:refresh-token-1");
  });

  it("rejects invalid credentials", async () => {
    const userRepository = new InMemoryAuthUserRepository();
    const passwordHasher = new FakePasswordHasher();
    const useCase = new AuthenticateUserUseCase({
      userRepository,
      passwordHasher,
      tokenService: new FakeTokenService(),
      refreshTokenGenerator: new FakeRefreshTokenGenerator(),
      refreshTokenHasher: new FakeRefreshTokenHasher(),
      refreshTokenRepository: new InMemoryRefreshTokenRepository(),
      refreshTokenTtlInMs: 30 * 24 * 60 * 60 * 1000,
    });

    await userRepository.create({
      email: "tiago@example.com",
      passwordHash: await passwordHasher.hash("123456"),
    });

    await expect(
      useCase.execute({
        email: "tiago@example.com",
        password: "wrong-pass",
      }),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
  });
});
