import type { AuthUser } from "./auth-user-repository.js";

export interface AuthResult {
  user: AuthUser;
  token: string;
}
