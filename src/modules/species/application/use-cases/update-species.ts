import { SpeciesNotFoundError } from "../errors/species-not-found-error.js";
import type { SpeciesRepository } from "../../domain/species-repository.js";
import type { Species, UpdateSpeciesInput } from "../../domain/species.js";

export interface UpdateSpeciesUseCaseInput extends UpdateSpeciesInput {
  speciesId: string;
}

interface UpdateSpeciesUseCaseDependencies {
  speciesRepository: SpeciesRepository;
}

export class UpdateSpeciesUseCase {
  constructor(private readonly dependencies: UpdateSpeciesUseCaseDependencies) {}

  async execute(input: UpdateSpeciesUseCaseInput): Promise<Species> {
    const species = await this.dependencies.speciesRepository.findById(input.speciesId);

    if (!species) {
      throw new SpeciesNotFoundError();
    }

    species.updateDetails({
      commonName: input.commonName,
      scientificName: input.scientificName,
      category: input.category,
      latitude: input.latitude,
      longitude: input.longitude,
    });

    return this.dependencies.speciesRepository.save(species);
  }
}
