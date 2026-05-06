import type { AuthResult } from "../auth-result.js";
import type { AuthUserRepository } from "../auth-user-repository.js";
import type { PasswordHasher } from "../password-hasher.js";
import type { RefreshTokenGenerator } from "../refresh-token-generator.js";
import type { RefreshTokenHasher } from "../refresh-token-hasher.js";
import type { RefreshTokenRepository } from "../refresh-token-repository.js";
import type { TokenService } from "../token-service.js";
import { EmailAlreadyInUseError } from "../errors/email-already-in-use-error.js";
import { issueAuthSession } from "../support/issue-auth-session.js";

export interface RegisterUserInput {
  email: string;
  password: string;
}

interface RegisterUserUseCaseDependencies {
  userRepository: AuthUserRepository;
  passwordHasher: PasswordHasher;
  refreshTokenGenerator: RefreshTokenGenerator;
  refreshTokenHasher: RefreshTokenHasher;
  refreshTokenRepository: RefreshTokenRepository;
  refreshTokenTtlInMs: number;
  tokenService: TokenService;
}

export class RegisterUserUseCase {
  constructor(private readonly dependencies: RegisterUserUseCaseDependencies) {}

  async execute(input: RegisterUserInput): Promise<AuthResult> {
    const existingUser = await this.dependencies.userRepository.findByEmail(input.email);

    if (existingUser) {
      throw new EmailAlreadyInUseError();
    }

    const passwordHash = await this.dependencies.passwordHasher.hash(input.password);
    const user = await this.dependencies.userRepository.create({
      email: input.email,
      passwordHash,
    });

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
