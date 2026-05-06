import type { Prisma } from "@prisma/client";

import { Species } from "../../domain/species.js";
import type { SpeciesWeatherSnapshot } from "../../domain/species-weather-snapshot.js";

type PrismaSpecies = Prisma.SpeciesGetPayload<Record<string, never>>;

export class PrismaSpeciesMapper {
  static toDomain(raw: PrismaSpecies) {
    return Species.restore({
      id: raw.id,
      commonName: raw.commonName,
      scientificName: raw.scientificName,
      category: raw.category,
      latitude: raw.latitude,
      longitude: raw.longitude,
      registeredAt: raw.registeredAt,
      weatherSnapshot: toWeatherSnapshot(raw),
    });
  }

  static toPersistence(species: Species) {
    const weatherSnapshot = species.getWeatherSnapshot();

    return {
      id: species.getId(),
      commonName: species.getCommonName(),
      scientificName: species.getScientificName(),
      category: species.getCategory(),
      latitude: species.getLatitude(),
      longitude: species.getLongitude(),
      registeredAt: species.getRegisteredAt(),
      weatherCapturedAt: weatherSnapshot?.capturedAt ?? null,
      weatherPrecipitation: weatherSnapshot?.precipitation ?? null,
      weatherRelativeHumidity2m: weatherSnapshot?.relativeHumidity2m ?? null,
      weatherTemperature2m: weatherSnapshot?.temperature2m ?? null,
      weatherWeatherCode: weatherSnapshot?.weatherCode ?? null,
      weatherWindDirection10m: weatherSnapshot?.windDirection10m ?? null,
      weatherWindSpeed10m: weatherSnapshot?.windSpeed10m ?? null,
    };
  }
}

function toWeatherSnapshot(raw: PrismaSpecies): SpeciesWeatherSnapshot | null {
  if (
    raw.weatherCapturedAt === null ||
    raw.weatherPrecipitation === null ||
    raw.weatherRelativeHumidity2m === null ||
    raw.weatherTemperature2m === null ||
    raw.weatherWeatherCode === null ||
    raw.weatherWindDirection10m === null ||
    raw.weatherWindSpeed10m === null
  ) {
    return null;
  }

  return {
    capturedAt: raw.weatherCapturedAt,
    precipitation: raw.weatherPrecipitation,
    relativeHumidity2m: raw.weatherRelativeHumidity2m,
    temperature2m: raw.weatherTemperature2m,
    weatherCode: raw.weatherWeatherCode,
    windDirection10m: raw.weatherWindDirection10m,
    windSpeed10m: raw.weatherWindSpeed10m,
  };
}
