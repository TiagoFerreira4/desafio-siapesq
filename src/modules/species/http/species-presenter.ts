import type { Species } from "../domain/species.js";
import type { SpeciesCategoryStatisticsItem } from "../application/use-cases/get-species-statistics.js";

export function toSpeciesResponse(species: Species) {
  const weatherSnapshot = species.getWeatherSnapshot();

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
    weather: weatherSnapshot
      ? {
          capturedAt: weatherSnapshot.capturedAt,
          precipitation: weatherSnapshot.precipitation,
          relativeHumidity2m: weatherSnapshot.relativeHumidity2m,
          temperature2m: weatherSnapshot.temperature2m,
          weatherCode: weatherSnapshot.weatherCode,
          windDirection10m: weatherSnapshot.windDirection10m,
          windSpeed10m: weatherSnapshot.windSpeed10m,
        }
      : null,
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
