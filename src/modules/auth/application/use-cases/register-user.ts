import type { AuthResult } from "../auth-result.js";
import type { AuthUserRepository } from "../auth-user-repository.js";
import type { PasswordHasher } from "../password-hasher.js";
import type { TokenService } from "../token-service.js";
import { EmailAlreadyInUseError } from "../errors/email-already-in-use-error.js";

export interface RegisterUserInput {
  email: string;
  password: string;
}

interface RegisterUserUseCaseDependencies {
  userRepository: AuthUserRepository;
  passwordHasher: PasswordHasher;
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
