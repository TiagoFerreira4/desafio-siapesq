import type { AuthResult } from "../auth-result.js";
import type { AuthUserRepository } from "../auth-user-repository.js";
import type { PasswordHasher } from "../password-hasher.js";
import type { RefreshTokenGenerator } from "../refresh-token-generator.js";
import type { RefreshTokenHasher } from "../refresh-token-hasher.js";
import type { RefreshTokenRepository } from "../refresh-token-repository.js";
import type { TokenService } from "../token-service.js";
import { InvalidCredentialsError } from "../errors/invalid-credentials-error.js";
import { issueAuthSession } from "../support/issue-auth-session.js";

export interface AuthenticateUserInput {
  email: string;
  password: string;
}

interface AuthenticateUserUseCaseDependencies {
  userRepository: AuthUserRepository;
  passwordHasher: PasswordHasher;
  refreshTokenGenerator: RefreshTokenGenerator;
  refreshTokenHasher: RefreshTokenHasher;
  refreshTokenRepository: RefreshTokenRepository;
  refreshTokenTtlInMs: number;
  tokenService: TokenService;
}

export class AuthenticateUserUseCase {
  constructor(private readonly dependencies: AuthenticateUserUseCaseDependencies) {}

  async execute(input: AuthenticateUserInput): Promise<AuthResult> {
    const user = await this.dependencies.userRepository.findByEmail(input.email);

    if (!user) {
      throw new InvalidCredentialsError();
    }

    const passwordMatches = await this.dependencies.passwordHasher.compare(
      input.password,
      user.passwordHash,
    );

    if (!passwordMatches) {
      throw new InvalidCredentialsError();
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
