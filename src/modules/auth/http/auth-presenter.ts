import type { AuthResult } from "../application/auth-result.js";
import type { AuthUser } from "../application/auth-user-repository.js";

function toUserResponse(user: AuthUser) {
  return {
    id: user.id,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function toAuthResponse(result: AuthResult) {
  return {
    refreshToken: result.refreshToken,
    user: toUserResponse(result.user),
    token: result.token,
  };
}
