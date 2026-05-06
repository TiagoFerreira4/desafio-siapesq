import type { CurrentWeatherSnapshotProvider } from "../../../external-data/index.js";
import { SpeciesNotFoundError } from "../errors/species-not-found-error.js";
import type { SpeciesRepository } from "../../domain/species-repository.js";
import type { Species, UpdateSpeciesInput } from "../../domain/species.js";
import { toSpeciesWeatherSnapshot } from "../support/to-species-weather-snapshot.js";

export interface UpdateSpeciesUseCaseInput extends UpdateSpeciesInput {
  speciesId: string;
}

interface UpdateSpeciesUseCaseDependencies {
  speciesRepository: SpeciesRepository;
  weatherSnapshotProvider: CurrentWeatherSnapshotProvider;
}

export class UpdateSpeciesUseCase {
  constructor(private readonly dependencies: UpdateSpeciesUseCaseDependencies) {}

  async execute(input: UpdateSpeciesUseCaseInput): Promise<Species> {
    const species = await this.dependencies.speciesRepository.findById(input.speciesId);

    if (!species) {
      throw new SpeciesNotFoundError();
    }

    const previousLatitude = species.getLatitude();
    const previousLongitude = species.getLongitude();

    species.updateDetails({
      commonName: input.commonName,
      scientificName: input.scientificName,
      category: input.category,
      latitude: input.latitude,
      longitude: input.longitude,
    });

    const locationChanged =
      previousLatitude !== species.getLatitude() || previousLongitude !== species.getLongitude();

    if (locationChanged) {
      const weatherSnapshot = await this.dependencies.weatherSnapshotProvider.getSnapshotByLocation({
        latitude: species.getLatitude(),
        longitude: species.getLongitude(),
      });

      if (weatherSnapshot) {
        species.applyWeatherSnapshot(toSpeciesWeatherSnapshot(weatherSnapshot));
      }
    }

    return this.dependencies.speciesRepository.save(species);
  }
}
