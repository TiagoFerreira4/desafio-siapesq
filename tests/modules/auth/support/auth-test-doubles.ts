import { randomUUID } from "node:crypto";

import type {
  AuthUser,
  AuthUserRepository,
  CreateAuthUserInput,
} from "../../../../src/modules/auth/application/auth-user-repository.js";
import type { PasswordHasher } from "../../../../src/modules/auth/application/password-hasher.js";
import type { TokenService } from "../../../../src/modules/auth/application/token-service.js";
import type { AuthenticatedUserPayload } from "../../../../src/shared/auth/authenticated-user-payload.js";

export class InMemoryAuthUserRepository implements AuthUserRepository {
  private users: AuthUser[] = [];

  async findByEmail(email: string): Promise<AuthUser | null> {
    return this.users.find((user) => user.email === email) ?? null;
  }

  async create(data: CreateAuthUserInput): Promise<AuthUser> {
    const user: AuthUser = {
      id: randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
      ...data,
    };

    this.users.push(user);

    return user;
  }
}

export class FakePasswordHasher implements PasswordHasher {
  async hash(value: string): Promise<string> {
    return `hashed:${value}`;
  }

  async compare(value: string, valueHash: string): Promise<boolean> {
    return valueHash === `hashed:${value}`;
  }
}

export class FakeTokenService implements TokenService {
  async sign(payload: AuthenticatedUserPayload): Promise<string> {
    return `token:${payload.sub}:${payload.email}`;
  }
}
