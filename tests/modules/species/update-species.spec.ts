import { describe, expect, it } from "vitest";

import { SpeciesNotFoundError } from "../../../src/modules/species/application/errors/species-not-found-error.js";
import { UpdateSpeciesUseCase } from "../../../src/modules/species/application/use-cases/update-species.js";
import { InvalidSpeciesLocationUpdateError } from "../../../src/modules/species/domain/errors/invalid-species-location-update-error.js";
import { InMemorySpeciesRepository } from "./support/in-memory-species-repository.js";
import { makeSpecies, makeSpeciesWeatherSnapshot } from "./support/species-fixtures.js";
import {
  makeCurrentWeatherSnapshot,
  StubCurrentWeatherSnapshotProvider,
} from "./support/weather-snapshot-provider-stubs.js";

describe("UpdateSpeciesUseCase", () => {
  it("updates an existing species and persists the edited state", async () => {
    const speciesRepository = new InMemorySpeciesRepository();
    const useCase = new UpdateSpeciesUseCase({
      speciesRepository,
      weatherSnapshotProvider: new StubCurrentWeatherSnapshotProvider(async ({ latitude }) =>
        makeCurrentWeatherSnapshot({
          temperature2m: latitude === -8.0476 ? 29.1 : 24.8,
        }),
      ),
    });

    await speciesRepository.create(
      makeSpecies({
        id: "species-1",
        commonName: "Arara azul",
        scientificName: "Anodorhynchus hyacinthinus",
        category: "ave",
        latitude: -14.235,
        longitude: -51.9253,
      }),
    );

    const updatedSpecies = await useCase.execute({
      speciesId: "species-1",
      commonName: "Arara-canindé",
      category: "fauna",
      latitude: -8.0476,
      longitude: -34.877,
    });

    expect(updatedSpecies.getCommonName()).toBe("Arara-canindé");
    expect(updatedSpecies.getCategory()).toBe("fauna");
    expect(updatedSpecies.getLatitude()).toBe(-8.0476);
    expect(updatedSpecies.getLongitude()).toBe(-34.877);
    expect(updatedSpecies.getWeatherSnapshot()?.temperature2m).toBe(29.1);

    const persistedSpecies = await speciesRepository.findById("species-1");

    expect(persistedSpecies?.getCommonName()).toBe("Arara-canindé");
    expect(persistedSpecies?.getWeatherSnapshot()?.temperature2m).toBe(29.1);
  });

  it("preserves the previous weather snapshot when the location changes and the provider fails", async () => {
    const speciesRepository = new InMemorySpeciesRepository();
    const existingWeatherSnapshot = makeSpeciesWeatherSnapshot({
      temperature2m: 22.4,
      weatherCode: 1,
    });
    const useCase = new UpdateSpeciesUseCase({
      speciesRepository,
      weatherSnapshotProvider: new StubCurrentWeatherSnapshotProvider(async () => null),
    });

    await speciesRepository.create(
      makeSpecies({
        id: "species-1",
        weatherSnapshot: existingWeatherSnapshot,
      }),
    );

    const updatedSpecies = await useCase.execute({
      speciesId: "species-1",
      latitude: -8.0476,
      longitude: -34.877,
    });

    expect(updatedSpecies.getLatitude()).toBe(-8.0476);
    expect(updatedSpecies.getLongitude()).toBe(-34.877);
    expect(updatedSpecies.getWeatherSnapshot()).toEqual(existingWeatherSnapshot);
  });

  it("does not refresh weather snapshot when the location does not change", async () => {
    const speciesRepository = new InMemorySpeciesRepository();
    const existingWeatherSnapshot = makeSpeciesWeatherSnapshot({
      temperature2m: 22.4,
    });
    let calls = 0;
    const useCase = new UpdateSpeciesUseCase({
      speciesRepository,
      weatherSnapshotProvider: new StubCurrentWeatherSnapshotProvider(async () => {
        calls += 1;
        return makeCurrentWeatherSnapshot();
      }),
    });

    await speciesRepository.create(
      makeSpecies({
        id: "species-1",
        weatherSnapshot: existingWeatherSnapshot,
      }),
    );

    const updatedSpecies = await useCase.execute({
      speciesId: "species-1",
      commonName: "Arara-canindé",
    });

    expect(updatedSpecies.getCommonName()).toBe("Arara-canindé");
    expect(updatedSpecies.getWeatherSnapshot()).toEqual(existingWeatherSnapshot);
    expect(calls).toBe(0);
  });

  it("rejects location edits when only one coordinate is informed", async () => {
    const speciesRepository = new InMemorySpeciesRepository();
    const useCase = new UpdateSpeciesUseCase({
      speciesRepository,
      weatherSnapshotProvider: new StubCurrentWeatherSnapshotProvider(async () =>
        makeCurrentWeatherSnapshot(),
      ),
    });

    await speciesRepository.create(
      makeSpecies({
        id: "species-1",
      }),
    );

    await expect(
      useCase.execute({
        speciesId: "species-1",
        latitude: -8.0476,
      }),
    ).rejects.toBeInstanceOf(InvalidSpeciesLocationUpdateError);
  });

  it("fails when the species does not exist", async () => {
    const speciesRepository = new InMemorySpeciesRepository();
    const useCase = new UpdateSpeciesUseCase({
      speciesRepository,
      weatherSnapshotProvider: new StubCurrentWeatherSnapshotProvider(async () =>
        makeCurrentWeatherSnapshot(),
      ),
    });

    await expect(
      useCase.execute({
        speciesId: "missing-species",
        commonName: "Nova espécie",
      }),
    ).rejects.toBeInstanceOf(SpeciesNotFoundError);
  });
});
