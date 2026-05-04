import { SpeciesDomainError } from "./species-domain-error.js";

export class InvalidLongitudeError extends SpeciesDomainError {
  constructor() {
    super("Longitude inválida.");
  }
}
