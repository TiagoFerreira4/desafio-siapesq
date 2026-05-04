import { SpeciesDomainError } from "./species-domain-error.js";

export class InvalidSpeciesCategoryError extends SpeciesDomainError {
  constructor() {
    super("Categoria da espécie inválida.");
  }
}
