import { describe, expect, it } from "vitest";

import { CreateSpeciesUseCase } from "../../../src/modules/species/application/use-cases/create-species.js";
import { InvalidLatitudeError } from "../../../src/modules/species/domain/errors/invalid-latitude-error.js";
import { Species } from "../../../src/modules/species/domain/species.js";
import { InMemorySpeciesRepository } from "./support/in-memory-species-repository.js";

describe("CreateSpeciesUseCase", () => {
  it("creates and persists a valid species", async () => {
    const speciesRepository = new InMemorySpeciesRepository();
    const useCase = new CreateSpeciesUseCase({
      speciesRepository,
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

    const persistedSpecies = await speciesRepository.findMany({
      searchTerm: "tucano",
    });

    expect(persistedSpecies).toHaveLength(1);
    expect(persistedSpecies[0]?.getScientificName()).toBe("Ramphastos toco");
  });

  it("propagates domain errors when the entity is invalid", async () => {
    const speciesRepository = new InMemorySpeciesRepository();
    const useCase = new CreateSpeciesUseCase({
      speciesRepository,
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
