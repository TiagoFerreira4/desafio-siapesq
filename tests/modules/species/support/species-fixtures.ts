import { randomUUID } from "node:crypto";

import { Species } from "../../../../src/modules/species/domain/species.js";
import type { SpeciesWeatherSnapshot } from "../../../../src/modules/species/domain/species-weather-snapshot.js";

export function makeSpecies(overrides: Partial<Parameters<typeof Species.restore>[0]> = {}) {
  return Species.restore({
    id: overrides.id ?? randomUUID(),
    commonName: overrides.commonName ?? "Arara azul",
    scientificName: overrides.scientificName ?? "Anodorhynchus hyacinthinus",
    category: overrides.category ?? "ave",
    latitude: overrides.latitude ?? -14.235,
    longitude: overrides.longitude ?? -51.9253,
    registeredAt: overrides.registeredAt ?? new Date("2026-05-04T10:00:00.000Z"),
    weatherSnapshot: overrides.weatherSnapshot ?? null,
  });
}

export function makeSpeciesWeatherSnapshot(
  overrides: Partial<SpeciesWeatherSnapshot> = {},
): SpeciesWeatherSnapshot {
  return {
    capturedAt: overrides.capturedAt ?? new Date("2026-05-05T12:00:00.000Z"),
    precipitation: overrides.precipitation ?? 1.2,
    relativeHumidity2m: overrides.relativeHumidity2m ?? 72,
    temperature2m: overrides.temperature2m ?? 24.8,
    weatherCode: overrides.weatherCode ?? 3,
    windDirection10m: overrides.windDirection10m ?? 135,
    windSpeed10m: overrides.windSpeed10m ?? 14.5,
  };
}
