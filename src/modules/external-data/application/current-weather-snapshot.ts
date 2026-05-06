export interface CurrentWeatherSnapshot {
  capturedAt: Date;
  precipitation: number;
  relativeHumidity2m: number;
  temperature2m: number;
  weatherCode: number;
  windDirection10m: number;
  windSpeed10m: number;
}
