import { ApplicationError } from "../../../../shared/errors/application-error.js";

export class SpeciesNotFoundError extends ApplicationError {
  constructor() {
    super("Espécie não encontrada.", 404);
  }
}
