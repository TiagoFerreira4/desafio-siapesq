import { describe, expect, it } from "vitest";

import { CreateSpeciesUseCase } from "../../../src/modules/species/application/use-cases/create-species.js";
import { InvalidLatitudeError } from "../../../src/modules/species/domain/errors/invalid-latitude-error.js";
import { Species } from "../../../src/modules/species/domain/species.js";
import { InMemorySpeciesRepository } from "./support/in-memory-species-repository.js";
import {
  makeCurrentWeatherSnapshot,
  StubCurrentWeatherSnapshotProvider,
} from "./support/weather-snapshot-provider-stubs.js";

describe("CreateSpeciesUseCase", () => {
  it("creates and persists a valid species", async () => {
    const speciesRepository = new InMemorySpeciesRepository();
    const useCase = new CreateSpeciesUseCase({
      speciesRepository,
      weatherSnapshotProvider: new StubCurrentWeatherSnapshotProvider(async () =>
        makeCurrentWeatherSnapshot(),
      ),
    });

    const species = await useCase.execute({
      commonName: "Tucano-toco",
      scientificName: "Ramphastos toco",
      category: "Ave",
      latitude: -15.7942,
      longitude: -47.8822,
    });

    expect(species).toBeInstanceOf(Species);
    expect(species.getCategory()).toBe("ave");
    expect(species.getWeatherSnapshot()?.temperature2m).toBe(24.8);

    const persistedSpecies = await speciesRepository.searchByName("tucano");

    expect(persistedSpecies).toHaveLength(1);
    expect(persistedSpecies[0]?.getScientificName()).toBe("Ramphastos toco");
    expect(persistedSpecies[0]?.getWeatherSnapshot()?.weatherCode).toBe(3);
  });

  it("persists the species without weather snapshot when the external provider fails", async () => {
    const speciesRepository = new InMemorySpeciesRepository();
    const useCase = new CreateSpeciesUseCase({
      speciesRepository,
      weatherSnapshotProvider: new StubCurrentWeatherSnapshotProvider(async () => null),
    });

    const species = await useCase.execute({
      commonName: "Tucano-toco",
      scientificName: "Ramphastos toco",
      category: "Ave",
      latitude: -15.7942,
      longitude: -47.8822,
    });

    expect(species.getWeatherSnapshot()).toBeNull();
  });

  it("propagates domain errors when the entity is invalid", async () => {
    const speciesRepository = new InMemorySpeciesRepository();
    const useCase = new CreateSpeciesUseCase({
      speciesRepository,
      weatherSnapshotProvider: new StubCurrentWeatherSnapshotProvider(async () =>
        makeCurrentWeatherSnapshot(),
      ),
    });

    await expect(
      useCase.execute({
        commonName: "Tucano-toco",
        scientificName: "Ramphastos toco",
        category: "Ave",
        latitude: 120,
        longitude: -47.8822,
      }),
    ).rejects.toBeInstanceOf(InvalidLatitudeError);
  });
});
