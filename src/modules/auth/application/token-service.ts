import type { AuthenticatedUserPayload } from "../../../shared/auth/authenticated-user-payload.js";

export interface TokenService {
  sign(payload: AuthenticatedUserPayload): Promise<string>;
}
