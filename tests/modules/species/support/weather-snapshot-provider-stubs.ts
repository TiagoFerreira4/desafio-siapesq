import type {
  CurrentWeatherSnapshot,
  CurrentWeatherSnapshotProvider,
} from "../../../../src/modules/external-data/index.js";
import type { WeatherLocationInput } from "../../../../src/modules/external-data/application/current-weather-snapshot-provider.js";

export class StubCurrentWeatherSnapshotProvider implements CurrentWeatherSnapshotProvider {
  constructor(
    private readonly resolver: (
      location: WeatherLocationInput,
    ) => Promise<CurrentWeatherSnapshot | null>,
  ) {}

  async getSnapshotByLocation(location: WeatherLocationInput): Promise<CurrentWeatherSnapshot | null> {
    return this.resolver(location);
  }
}

export function makeCurrentWeatherSnapshot(
  overrides: Partial<CurrentWeatherSnapshot> = {},
): CurrentWeatherSnapshot {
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
