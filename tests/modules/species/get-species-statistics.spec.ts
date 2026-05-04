import { describe, expect, it } from "vitest";

import { GetSpeciesStatisticsUseCase } from "../../../src/modules/species/application/use-cases/get-species-statistics.js";
import { InMemorySpeciesRepository } from "./support/in-memory-species-repository.js";
import { makeSpecies } from "./support/species-fixtures.js";

describe("GetSpeciesStatisticsUseCase", () => {
  it("returns the count of species grouped by category", async () => {
    const speciesRepository = new InMemorySpeciesRepository();
    const useCase = new GetSpeciesStatisticsUseCase({
      speciesRepository,
    });

    await speciesRepository.create(
      makeSpecies({
        id: "species-1",
        category: "ave",
      }),
    );
    await speciesRepository.create(
      makeSpecies({
        id: "species-2",
        category: "ave",
      }),
    );
    await speciesRepository.create(
      makeSpecies({
        id: "species-3",
        category: "peixe",
      }),
    );

    const result = await useCase.execute();

    expect(result).toEqual([
      {
        category: "ave",
        count: 2,
      },
      {
        category: "peixe",
        count: 1,
      },
    ]);
  });
});
