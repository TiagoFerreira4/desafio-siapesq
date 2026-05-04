import type { AuthResult } from "../auth-result.js";
import type { AuthUserRepository } from "../auth-user-repository.js";
import type { PasswordHasher } from "../password-hasher.js";
import type { TokenService } from "../token-service.js";
import { InvalidCredentialsError } from "../errors/invalid-credentials-error.js";

export interface AuthenticateUserInput {
  email: string;
  password: string;
}

interface AuthenticateUserUseCaseDependencies {
  userRepository: AuthUserRepository;
  passwordHasher: PasswordHasher;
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

    const token = await this.dependencies.tokenService.sign({
      sub: user.id,
      email: user.email,
    });

    return {
      user,
      token,
    };
  }
}
