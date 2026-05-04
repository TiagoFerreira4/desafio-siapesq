import type { SpeciesRepository } from "../../domain/species-repository.js";

export interface FilterSpeciesByCategoryInput {
  category: string;
}

interface FilterSpeciesByCategoryUseCaseDependencies {
  speciesRepository: SpeciesRepository;
}

export class FilterSpeciesByCategoryUseCase {
  constructor(private readonly dependencies: FilterSpeciesByCategoryUseCaseDependencies) {}

  async execute(input: FilterSpeciesByCategoryInput) {
    return this.dependencies.speciesRepository.findByCategory(input.category);
  }
}
