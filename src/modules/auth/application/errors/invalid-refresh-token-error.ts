import { ApplicationError } from "../../../../shared/errors/application-error.js";

export class InvalidRefreshTokenError extends ApplicationError {
  constructor() {
    super("Refresh token inválido ou expirado.", 401);
  }
}
