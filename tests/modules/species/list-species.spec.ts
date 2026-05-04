import { describe, expect, it } from "vitest";

import { ListSpeciesUseCase } from "../../../src/modules/species/application/use-cases/list-species.js";
import { InMemorySpeciesRepository } from "./support/in-memory-species-repository.js";
import { makeSpecies } from "./support/species-fixtures.js";

describe("ListSpeciesUseCase", () => {
  it("returns all species ordered by registration date descending", async () => {
    const speciesRepository = new InMemorySpeciesRepository();
    const useCase = new ListSpeciesUseCase({
      speciesRepository,
    });

    await speciesRepository.create(
      makeSpecies({
        id: "species-1",
        commonName: "Espécie antiga",
        registeredAt: new Date("2026-05-03T10:00:00.000Z"),
      }),
    );
    await speciesRepository.create(
      makeSpecies({
        id: "species-2",
        commonName: "Espécie recente",
        registeredAt: new Date("2026-05-04T10:00:00.000Z"),
      }),
    );

    const result = await useCase.execute();

    expect(result.map((species) => species.getId())).toEqual(["species-2", "species-1"]);
  });
});
