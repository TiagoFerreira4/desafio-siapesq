import type { AuthResult } from "../auth-result.js";
import type { AuthUserRepository } from "../auth-user-repository.js";
import { InvalidRefreshTokenError } from "../errors/invalid-refresh-token-error.js";
import type { RefreshTokenGenerator } from "../refresh-token-generator.js";
import type { RefreshTokenHasher } from "../refresh-token-hasher.js";
import type { RefreshTokenRepository } from "../refresh-token-repository.js";
import { issueAuthSession } from "../support/issue-auth-session.js";
import type { TokenService } from "../token-service.js";

export interface RefreshSessionInput {
  refreshToken: string;
}

interface RefreshSessionUseCaseDependencies {
  refreshTokenGenerator: RefreshTokenGenerator;
  refreshTokenHasher: RefreshTokenHasher;
  refreshTokenRepository: RefreshTokenRepository;
  refreshTokenTtlInMs: number;
  tokenService: TokenService;
  userRepository: AuthUserRepository;
}

export class RefreshSessionUseCase {
  constructor(private readonly dependencies: RefreshSessionUseCaseDependencies) {}

  async execute(input: RefreshSessionInput): Promise<AuthResult> {
    const refreshTokenHash = await this.dependencies.refreshTokenHasher.hash(input.refreshToken);
    const storedRefreshToken =
      await this.dependencies.refreshTokenRepository.findByTokenHash(refreshTokenHash);

    if (!storedRefreshToken || storedRefreshToken.expiresAt.getTime() <= Date.now()) {
      throw new InvalidRefreshTokenError();
    }

    const user = await this.dependencies.userRepository.findById(storedRefreshToken.userId);

    if (!user) {
      throw new InvalidRefreshTokenError();
    }

    return issueAuthSession({
      user,
      tokenService: this.dependencies.tokenService,
      refreshTokenGenerator: this.dependencies.refreshTokenGenerator,
      refreshTokenHasher: this.dependencies.refreshTokenHasher,
      refreshTokenRepository: this.dependencies.refreshTokenRepository,
      refreshTokenTtlInMs: this.dependencies.refreshTokenTtlInMs,
    });
  }
}
