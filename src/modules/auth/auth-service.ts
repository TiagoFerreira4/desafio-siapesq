import { compare, hash } from "bcryptjs";

import { env } from "../../config/env.js";
import type { UserRecord, UserRepository } from "../users/user-repository.js";
import type { LoginInput, RegisterInput } from "./auth-schemas.js";

export class EmailAlreadyInUseError extends Error {
  constructor() {
    super("E-mail já está em uso.");
  }
}

export class InvalidCredentialsError extends Error {
  constructor() {
    super("Credenciais inválidas.");
  }
}

export function buildAuthService(userRepository: UserRepository) {
  return {
    async register(input: RegisterInput): Promise<UserRecord> {
      const existingUser = await userRepository.findByEmail(input.email);

      if (existingUser) {
        throw new EmailAlreadyInUseError();
      }

      const passwordHash = await hash(input.password, env.SALT_ROUNDS);

      return userRepository.create({
        email: input.email,
        passwordHash,
      });
    },

    async login(input: LoginInput): Promise<UserRecord> {
      const user = await userRepository.findByEmail(input.email);

      if (!user) {
        throw new InvalidCredentialsError();
      }

      const passwordMatches = await compare(input.password, user.passwordHash);

      if (!passwordMatches) {
        throw new InvalidCredentialsError();
      }

      return user;
    },
  };
}
