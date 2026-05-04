import { SpeciesDomainError } from "./species-domain-error.js";

export class InvalidSpeciesLocationUpdateError extends SpeciesDomainError {
  constructor() {
    super("Latitude e longitude devem ser informadas juntas na edição da espécie.");
  }
}
