import { randomUUID } from "node:crypto";

import { Species } from "../../../../src/modules/species/domain/species.js";

export function makeSpecies(overrides: Partial<Parameters<typeof Species.restore>[0]> = {}) {
  return Species.restore({
    id: overrides.id ?? randomUUID(),
    commonName: overrides.commonName ?? "Arara azul",
    scientificName: overrides.scientificName ?? "Anodorhynchus hyacinthinus",
    category: overrides.category ?? "ave",
    latitude: overrides.latitude ?? -14.235,
    longitude: overrides.longitude ?? -51.9253,
    registeredAt: overrides.registeredAt ?? new Date("2026-05-04T10:00:00.000Z"),
  });
}
