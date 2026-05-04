import { describe, expect, it } from "vitest";

import { FilterSpeciesByCategoryUseCase } from "../../../src/modules/species/application/use-cases/filter-species-by-category.js";
import { InMemorySpeciesRepository } from "./support/in-memory-species-repository.js";
import { makeSpecies } from "./support/species-fixtures.js";

describe("FilterSpeciesByCategoryUseCase", () => {
  it("returns only species from the requested category", async () => {
    const speciesRepository = new InMemorySpeciesRepository();
    const useCase = new FilterSpeciesByCategoryUseCase({
      speciesRepository,
    });

    await speciesRepository.create(
      makeSpecies({
        id: "species-1",
        commonName: "Arara azul",
        category: "ave",
      }),
    );
    await speciesRepository.create(
      makeSpecies({
        id: "species-2",
        commonName: "Tilápia",
        scientificName: "Oreochromis niloticus",
        category: "peixe",
      }),
    );

    const result = await useCase.execute({
      category: "Ave",
    });

    expect(result).toHaveLength(1);
    expect(result[0]?.getId()).toBe("species-1");
    expect(result[0]?.getCategory()).toBe("ave");
  });
});
