import type { CurrentWeatherSnapshot } from "../../../external-data/index.js";
import type { SpeciesWeatherSnapshot } from "../../domain/species-weather-snapshot.js";

export function toSpeciesWeatherSnapshot(
  snapshot: CurrentWeatherSnapshot | null,
): SpeciesWeatherSnapshot | null {
  if (!snapshot) {
    return null;
  }

  return {
    capturedAt: snapshot.capturedAt,
    precipitation: snapshot.precipitation,
    relativeHumidity2m: snapshot.relativeHumidity2m,
    temperature2m: snapshot.temperature2m,
    weatherCode: snapshot.weatherCode,
    windDirection10m: snapshot.windDirection10m,
    windSpeed10m: snapshot.windSpeed10m,
  };
}
