import { SpeciesDomainError } from "./species-domain-error.js";

export class InvalidScientificNameError extends SpeciesDomainError {
  constructor() {
    super("Nome científico inválido.");
  }
}
