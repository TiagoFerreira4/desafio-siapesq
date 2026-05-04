import type { FastifyInstance } from "fastify";

import type { AuthenticatedUserPayload } from "../../../shared/auth/authenticated-user-payload.js";
import type { TokenService } from "../application/token-service.js";

export class FastifyJwtTokenService implements TokenService {
  constructor(private readonly jwt: FastifyInstance["jwt"]) {}

  async sign(payload: AuthenticatedUserPayload): Promise<string> {
    return this.jwt.sign(payload);
  }
}
