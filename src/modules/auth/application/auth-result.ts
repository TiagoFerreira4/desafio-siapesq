import type { AuthUser } from "./auth-user-repository.js";

export interface AuthResult {
  refreshToken: string;
  user: AuthUser;
  token: string;
}
