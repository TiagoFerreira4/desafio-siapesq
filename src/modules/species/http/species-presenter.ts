import type { Species } from "../domain/species.js";
import type { SpeciesCategoryStatisticsItem } from "../application/use-cases/get-species-statistics.js";

export function toSpeciesResponse(species: Species) {
  return {
    id: species.getId(),
    commonName: species.getCommonName(),
    scientificName: species.getScientificName(),
    category: species.getCategory(),
    location: {
      latitude: species.getLatitude(),
      longitude: species.getLongitude(),
    },
    registeredAt: species.getRegisteredAt(),
  };
}

export function toSpeciesListResponse(species: Species[]) {
  return {
    species: species.map(toSpeciesResponse),
  };
}

export function toSpeciesStatisticsResponse(statistics: SpeciesCategoryStatisticsItem[]) {
  return {
    statistics,
  };
}
