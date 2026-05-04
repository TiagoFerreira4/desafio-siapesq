import type { SpeciesRepository } from "../../domain/species-repository.js";

interface ListSpeciesUseCaseDependencies {
  speciesRepository: SpeciesRepository;
}

export class ListSpeciesUseCase {
  constructor(private readonly dependencies: ListSpeciesUseCaseDependencies) {}

  async execute() {
    return this.dependencies.speciesRepository.findAll();
  }
}
