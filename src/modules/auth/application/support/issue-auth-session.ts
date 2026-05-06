import type { AuthResult } from "../auth-result.js";
import type { AuthUser } from "../auth-user-repository.js";
import type { RefreshTokenGenerator } from "../refresh-token-generator.js";
import type { RefreshTokenHasher } from "../refresh-token-hasher.js";
import type { RefreshTokenRepository } from "../refresh-token-repository.js";
import type { TokenService } from "../token-service.js";

interface IssueAuthSessionOptions {
  refreshTokenGenerator: RefreshTokenGenerator;
  refreshTokenHasher: RefreshTokenHasher;
  refreshTokenRepository: RefreshTokenRepository;
  refreshTokenTtlInMs: number;
  tokenService: TokenService;
  user: AuthUser;
}

export async function issueAuthSession(options: IssueAuthSessionOptions): Promise<AuthResult> {
  const token = await options.tokenService.sign({
    sub: options.user.id,
    email: options.user.email,
  });

  const refreshToken = await options.refreshTokenGenerator.generate();
  const refreshTokenHash = await options.refreshTokenHasher.hash(refreshToken);
  const expiresAt = new Date(Date.now() + options.refreshTokenTtlInMs);

  await options.refreshTokenRepository.save({
    userId: options.user.id,
    tokenHash: refreshTokenHash,
    expiresAt,
  });

  return {
    user: options.user,
    token,
    refreshToken,
  };
}
