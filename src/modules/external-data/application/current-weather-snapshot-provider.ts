import type { CurrentWeatherSnapshot } from "./current-weather-snapshot.js";

export interface WeatherLocationInput {
  latitude: number;
  longitude: number;
}

export interface CurrentWeatherSnapshotProvider {
  getSnapshotByLocation(location: WeatherLocationInput): Promise<CurrentWeatherSnapshot | null>;
}
