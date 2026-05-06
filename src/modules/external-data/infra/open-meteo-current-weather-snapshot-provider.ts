import { z } from "zod";

import type { CurrentWeatherSnapshot } from "../application/current-weather-snapshot.js";
import type {
  CurrentWeatherSnapshotProvider,
  WeatherLocationInput,
} from "../application/current-weather-snapshot-provider.js";

const openMeteoResponseSchema = z.object({
  current: z.object({
    time: z.number().int(),
    temperature_2m: z.number(),
    relative_humidity_2m: z.number(),
    precipitation: z.number(),
    weather_code: z.number(),
    wind_speed_10m: z.number(),
    wind_direction_10m: z.number(),
  }),
});

interface OpenMeteoCurrentWeatherSnapshotProviderOptions {
  baseUrl: string;
}

export class OpenMeteoCurrentWeatherSnapshotProvider implements CurrentWeatherSnapshotProvider {
  private readonly baseUrl: string;

  constructor(options: OpenMeteoCurrentWeatherSnapshotProviderOptions) {
    this.baseUrl = options.baseUrl;
  }

  async getSnapshotByLocation(
    location: WeatherLocationInput,
  ): Promise<CurrentWeatherSnapshot | null> {
    const url = new URL("/v1/forecast", this.baseUrl);

    url.searchParams.set("latitude", String(location.latitude));
    url.searchParams.set("longitude", String(location.longitude));
    url.searchParams.set(
      "current",
      [
        "temperature_2m",
        "relative_humidity_2m",
        "precipitation",
        "weather_code",
        "wind_speed_10m",
        "wind_direction_10m",
      ].join(","),
    );
    url.searchParams.set("timeformat", "unixtime");
    url.searchParams.set("timezone", "GMT");

    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(5_000),
      });

      if (!response.ok) {
        return null;
      }

      const parsedResponse = openMeteoResponseSchema.safeParse(await response.json());

      if (!parsedResponse.success) {
        return null;
      }

      return {
        capturedAt: new Date(parsedResponse.data.current.time * 1_000),
        precipitation: parsedResponse.data.current.precipitation,
        relativeHumidity2m: parsedResponse.data.current.relative_humidity_2m,
        temperature2m: parsedResponse.data.current.temperature_2m,
        weatherCode: parsedResponse.data.current.weather_code,
        windDirection10m: parsedResponse.data.current.wind_direction_10m,
        windSpeed10m: parsedResponse.data.current.wind_speed_10m,
      };
    } catch {
      return null;
    }
  }
}
