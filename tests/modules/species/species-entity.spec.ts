import { describe, expect, it, vi } from "vitest";

import { InvalidSpeciesLocationUpdateError } from "../../../src/modules/species/domain/errors/invalid-species-location-update-error.js";
import { Species } from "../../../src/modules/species/domain/species.js";

describe("Species entity", () => {
  it("creates a species with generated id and registration date", () => {
    const beforeCreation = new Date("2026-05-04T00:00:00.000Z");
    const afterCreation = new Date("2026-05-04T23:59:59.999Z");
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-05-04T10:30:00.000Z"));

    const species = Species.create({
      commonName: "Arara azul",
      scientificName: "Anodorhynchus hyacinthinus",
      category: "Ave",
      latitude: -14.235,
      longitude: -51.9253,
    });

    expect(species.getId()).toEqual(expect.any(String));
    expect(species.getRegisteredAt()).toBeInstanceOf(Date);
    expect(species.getRegisteredAt().getTime()).toBeGreaterThanOrEqual(beforeCreation.getTime());
    expect(species.getRegisteredAt().getTime()).toBeLessThanOrEqual(afterCreation.getTime());

    vi.useRealTimers();
  });

  it("matches search terms and categories semantically", () => {
    const species = Species.create({
      commonName: "Arara azul",
      scientificName: "Anodorhynchus hyacinthinus",
      category: "Ave",
      latitude: -14.235,
      longitude: -51.9253,
    });

    expect(species.belongsToCategory("ave")).toBe(true);
    expect(species.matchesSearchTerm("arara")).toBe(true);
    expect(species.matchesSearchTerm("hyacinthinus")).toBe(true);
    expect(species.matchesSearchTerm("peixe")).toBe(false);
  });

  it("changes state through business methods instead of raw mutation", () => {
    const species = Species.create({
      commonName: "Arara azul",
      scientificName: "Anodorhynchus hyacinthinus",
      category: "Ave",
      latitude: -14.235,
      longitude: -51.9253,
    });

    species.renameCommonName("Arara-canindé");
    species.recategorize("Fauna");
    species.relocate({
      latitude: -8.0476,
      longitude: -34.877,
    });

    expect(species.getCommonName()).toBe("Arara-canindé");
    expect(species.getCategory()).toBe("fauna");
    expect(species.getLatitude()).toBe(-8.0476);
    expect(species.getLongitude()).toBe(-34.877);
  });

  it("updates multiple editable fields through a single domain operation", () => {
    const species = Species.create({
      commonName: "Arara azul",
      scientificName: "Anodorhynchus hyacinthinus",
      category: "Ave",
      latitude: -14.235,
      longitude: -51.9253,
    });

    species.updateDetails({
      commonName: "Arara-canindé",
      category: "Fauna",
      latitude: -8.0476,
      longitude: -34.877,
    });

    expect(species.getCommonName()).toBe("Arara-canindé");
    expect(species.getCategory()).toBe("fauna");
    expect(species.getLatitude()).toBe(-8.0476);
    expect(species.getLongitude()).toBe(-34.877);
  });

  it("rejects location updates when only one coordinate is informed", () => {
    const species = Species.create({
      commonName: "Arara azul",
      scientificName: "Anodorhynchus hyacinthinus",
      category: "Ave",
      latitude: -14.235,
      longitude: -51.9253,
    });

    expect(() =>
      species.updateDetails({
        latitude: -8.0476,
      }),
    ).toThrow(InvalidSpeciesLocationUpdateError);
  });
});
