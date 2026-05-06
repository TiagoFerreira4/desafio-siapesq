import { afterEach, describe, expect, it, vi } from "vitest";

import { OpenMeteoCurrentWeatherSnapshotProvider } from "../../../src/modules/external-data/index.js";

afterEach(async () => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("OpenMeteoCurrentWeatherSnapshotProvider", () => {
  it("maps the Open-Meteo current payload into the internal snapshot shape", async () => {
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          current: {
            time: 1_778_068_800,
            temperature_2m: 26.4,
            relative_humidity_2m: 81,
            precipitation: 0.5,
            weather_code: 61,
            wind_speed_10m: 18.7,
            wind_direction_10m: 210,
          },
        }),
        {
          status: 200,
          headers: {
            "content-type": "application/json",
          },
        },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);
    const provider = new OpenMeteoCurrentWeatherSnapshotProvider({
      baseUrl: "https://api.open-meteo.com",
    });

    const snapshot = await provider.getSnapshotByLocation({
      latitude: -8.0476,
      longitude: -34.877,
    });
    const requestUrl = String(fetchMock.mock.calls[0]?.[0]);

    expect(requestUrl).toContain("/v1/forecast?");
    expect(requestUrl).toContain("latitude=-8.0476");
    expect(requestUrl).toContain("longitude=-34.877");
    expect(requestUrl).toContain(
      "current=temperature_2m%2Crelative_humidity_2m%2Cprecipitation%2Cweather_code%2Cwind_speed_10m%2Cwind_direction_10m",
    );
    expect(requestUrl).toContain("timeformat=unixtime");
    expect(requestUrl).toContain("timezone=GMT");
    expect(snapshot).toEqual({
      capturedAt: new Date("2026-05-06T12:00:00.000Z"),
      precipitation: 0.5,
      relativeHumidity2m: 81,
      temperature2m: 26.4,
      weatherCode: 61,
      windDirection10m: 210,
      windSpeed10m: 18.7,
    });
  });

  it("returns null when Open-Meteo responds with an HTTP error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("unavailable", { status: 503 })),
    );
    const provider = new OpenMeteoCurrentWeatherSnapshotProvider({
      baseUrl: "https://api.open-meteo.com",
    });

    const snapshot = await provider.getSnapshotByLocation({
      latitude: -8.0476,
      longitude: -34.877,
    });

    expect(snapshot).toBeNull();
  });

  it("returns null when the payload does not match the expected current weather schema", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            current: {
              time: "invalid",
            },
          }),
          {
            status: 200,
            headers: {
              "content-type": "application/json",
            },
          },
        ),
      ),
    );
    const provider = new OpenMeteoCurrentWeatherSnapshotProvider({
      baseUrl: "https://api.open-meteo.com",
    });

    const snapshot = await provider.getSnapshotByLocation({
      latitude: -8.0476,
      longitude: -34.877,
    });

    expect(snapshot).toBeNull();
  });

  it("returns null when fetch throws", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network failed");
      }),
    );
    const provider = new OpenMeteoCurrentWeatherSnapshotProvider({
      baseUrl: "https://api.open-meteo.com",
    });

    const snapshot = await provider.getSnapshotByLocation({
      latitude: -8.0476,
      longitude: -34.877,
    });

    expect(snapshot).toBeNull();
  });
});
