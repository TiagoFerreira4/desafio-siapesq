import type { SpeciesRepository } from "../../domain/species-repository.js";

export interface SearchSpeciesByNameInput {
  searchTerm: string;
}

interface SearchSpeciesByNameUseCaseDependencies {
  speciesRepository: SpeciesRepository;
}

export class SearchSpeciesByNameUseCase {
  constructor(private readonly dependencies: SearchSpeciesByNameUseCaseDependencies) {}

  async execute(input: SearchSpeciesByNameInput) {
    return this.dependencies.speciesRepository.searchByName(input.searchTerm);
  }
}
