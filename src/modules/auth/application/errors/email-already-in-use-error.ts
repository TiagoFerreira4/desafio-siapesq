import { ApplicationError } from "../../../../shared/errors/application-error.js";

export class EmailAlreadyInUseError extends ApplicationError {
  constructor() {
    super("E-mail já está em uso.", 409);
  }
}
