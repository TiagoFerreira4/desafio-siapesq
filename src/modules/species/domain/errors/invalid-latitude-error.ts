import { SpeciesDomainError } from "./species-domain-error.js";

export class InvalidLatitudeError extends SpeciesDomainError {
  constructor() {
    super("Latitude inválida.");
  }
}
