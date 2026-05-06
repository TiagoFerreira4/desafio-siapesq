import type { CurrentWeatherSnapshotProvider } from "../../../external-data/index.js";
import { Species, type CreateSpeciesInput } from "../../domain/species.js";
import type { SpeciesRepository } from "../../domain/species-repository.js";
import { toSpeciesWeatherSnapshot } from "../support/to-species-weather-snapshot.js";

interface CreateSpeciesUseCaseDependencies {
  speciesRepository: SpeciesRepository;
  weatherSnapshotProvider: CurrentWeatherSnapshotProvider;
}

export class CreateSpeciesUseCase {
  constructor(private readonly dependencies: CreateSpeciesUseCaseDependencies) {}

  async execute(input: CreateSpeciesInput): Promise<Species> {
    const species = Species.create(input);
    const weatherSnapshot = await this.dependencies.weatherSnapshotProvider.getSnapshotByLocation({
      latitude: species.getLatitude(),
      longitude: species.getLongitude(),
    });

    species.applyWeatherSnapshot(toSpeciesWeatherSnapshot(weatherSnapshot));

    return this.dependencies.speciesRepository.create(species);
  }
}
