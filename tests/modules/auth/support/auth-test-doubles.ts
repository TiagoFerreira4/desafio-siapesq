import { randomUUID } from "node:crypto";

import type {
  AuthUser,
  AuthUserRepository,
  CreateAuthUserInput,
} from "../../../../src/modules/auth/application/auth-user-repository.js";
import type { PasswordHasher } from "../../../../src/modules/auth/application/password-hasher.js";
import type { RefreshTokenGenerator } from "../../../../src/modules/auth/application/refresh-token-generator.js";
import type { RefreshTokenHasher } from "../../../../src/modules/auth/application/refresh-token-hasher.js";
import type {
  RefreshTokenRecord,
  RefreshTokenRepository,
  SaveRefreshTokenInput,
} from "../../../../src/modules/auth/application/refresh-token-repository.js";
import type { TokenService } from "../../../../src/modules/auth/application/token-service.js";
import type { AuthenticatedUserPayload } from "../../../../src/shared/auth/authenticated-user-payload.js";

export class InMemoryAuthUserRepository implements AuthUserRepository {
  private users: AuthUser[] = [];

  async findById(id: string): Promise<AuthUser | null> {
    return this.users.find((user) => user.id === id) ?? null;
  }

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

export class InMemoryRefreshTokenRepository implements RefreshTokenRepository {
  private refreshTokens: RefreshTokenRecord[] = [];

  async findByTokenHash(tokenHash: string): Promise<RefreshTokenRecord | null> {
    return this.refreshTokens.find((token) => token.tokenHash === tokenHash) ?? null;
  }

  async findByUserId(userId: string): Promise<RefreshTokenRecord | null> {
    return this.refreshTokens.find((token) => token.userId === userId) ?? null;
  }

  async save(data: SaveRefreshTokenInput): Promise<RefreshTokenRecord> {
    const existingRefreshToken = await this.findByUserId(data.userId);

    if (existingRefreshToken) {
      existingRefreshToken.tokenHash = data.tokenHash;
      existingRefreshToken.expiresAt = data.expiresAt;
      existingRefreshToken.updatedAt = new Date();

      return existingRefreshToken;
    }

    const refreshToken: RefreshTokenRecord = {
      id: randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
      ...data,
    };

    this.refreshTokens.push(refreshToken);

    return refreshToken;
  }
}

export class FakeRefreshTokenGenerator implements RefreshTokenGenerator {
  private counter = 0;

  async generate(): Promise<string> {
    this.counter += 1;

    return `refresh-token-${this.counter}`;
  }
}

export class FakeRefreshTokenHasher implements RefreshTokenHasher {
  async hash(value: string): Promise<string> {
    return `hashed-refresh:${value}`;
  }
}
