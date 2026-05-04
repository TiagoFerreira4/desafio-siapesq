import { SpeciesDomainError } from "./species-domain-error.js";

export class InvalidCommonNameError extends SpeciesDomainError {
  constructor() {
    super("Nome comum inválido.");
  }
}
