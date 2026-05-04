import { describe, expect, it } from "vitest";

import { SearchSpeciesByNameUseCase } from "../../../src/modules/species/application/use-cases/search-species-by-name.js";
import { InMemorySpeciesRepository } from "./support/in-memory-species-repository.js";
import { makeSpecies } from "./support/species-fixtures.js";

describe("SearchSpeciesByNameUseCase", () => {
  it("finds species by common name or scientific name", async () => {
    const speciesRepository = new InMemorySpeciesRepository();
    const useCase = new SearchSpeciesByNameUseCase({
      speciesRepository,
    });

    await speciesRepository.create(
      makeSpecies({
        id: "species-1",
        commonName: "Arara azul",
        scientificName: "Anodorhynchus hyacinthinus",
      }),
    );
    await speciesRepository.create(
      makeSpecies({
        id: "species-2",
        commonName: "Tucano-toco",
        scientificName: "Ramphastos toco",
      }),
    );

    const byCommonName = await useCase.execute({
      searchTerm: "arara",
    });
    const byScientificName = await useCase.execute({
      searchTerm: "ramphastos",
    });

    expect(byCommonName.map((species) => species.getId())).toEqual(["species-1"]);
    expect(byScientificName.map((species) => species.getId())).toEqual(["species-2"]);
  });
});
