import { describe, expect, it } from "vitest";

import { EmailAlreadyInUseError } from "../../../src/modules/auth/application/errors/email-already-in-use-error.js";
import { RegisterUserUseCase } from "../../../src/modules/auth/application/use-cases/register-user.js";
import {
  FakePasswordHasher,
  FakeTokenService,
  InMemoryAuthUserRepository,
} from "./support/auth-test-doubles.js";

describe("RegisterUserUseCase", () => {
  it("creates a new user and returns a token", async () => {
    const userRepository = new InMemoryAuthUserRepository();
    const useCase = new RegisterUserUseCase({
      userRepository,
      passwordHasher: new FakePasswordHasher(),
      tokenService: new FakeTokenService(),
    });

    const result = await useCase.execute({
      email: "tiago@example.com",
      password: "123456",
    });

    expect(result.user.email).toBe("tiago@example.com");
    expect(result.user.passwordHash).toBe("hashed:123456");
    expect(result.token).toBe(`token:${result.user.id}:tiago@example.com`);
  });

  it("rejects duplicated e-mail", async () => {
    const userRepository = new InMemoryAuthUserRepository();
    const useCase = new RegisterUserUseCase({
      userRepository,
      passwordHasher: new FakePasswordHasher(),
      tokenService: new FakeTokenService(),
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
