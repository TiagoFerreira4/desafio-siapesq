import { Species, type CreateSpeciesInput } from "../../domain/species.js";
import type { SpeciesRepository } from "../../domain/species-repository.js";

interface CreateSpeciesUseCaseDependencies {
  speciesRepository: SpeciesRepository;
}

export class CreateSpeciesUseCase {
  constructor(private readonly dependencies: CreateSpeciesUseCaseDependencies) {}

  async execute(input: CreateSpeciesInput): Promise<Species> {
    const species = Species.create(input);

    return this.dependencies.speciesRepository.create(species);
  }
}
