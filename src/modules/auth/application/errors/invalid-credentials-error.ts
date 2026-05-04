import { ApplicationError } from "../../../../shared/errors/application-error.js";

export class InvalidCredentialsError extends ApplicationError {
  constructor() {
    super("Credenciais inválidas.", 401);
  }
}
