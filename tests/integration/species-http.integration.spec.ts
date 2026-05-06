import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import { prisma } from "../../src/lib/prisma.js";
import {
  authenticateHttpRequest,
  makeHttpIntegrationApp,
  registerHttpIntegrationHooks,
} from "./support/http-integration.js";
import {
  makeCurrentWeatherSnapshot,
  StubCurrentWeatherSnapshotProvider,
} from "../modules/species/support/weather-snapshot-provider-stubs.js";

registerHttpIntegrationHooks();

function makePersistedSpeciesInput(
  overrides: Partial<{
    id: string;
    commonName: string;
    scientificName: string;
    category: string;
    latitude: number;
    longitude: number;
    registeredAt: Date;
    weatherCapturedAt: Date | null;
    weatherPrecipitation: number | null;
    weatherRelativeHumidity2m: number | null;
    weatherTemperature2m: number | null;
    weatherWeatherCode: number | null;
    weatherWindDirection10m: number | null;
    weatherWindSpeed10m: number | null;
  }> = {},
) {
  return {
    id: overrides.id ?? randomUUID(),
    commonName: overrides.commonName ?? "Arara azul",
    scientificName: overrides.scientificName ?? "Anodorhynchus hyacinthinus",
    category: overrides.category ?? "ave",
    latitude: overrides.latitude ?? -14.235,
    longitude: overrides.longitude ?? -51.9253,
    registeredAt: overrides.registeredAt ?? new Date("2026-05-04T10:00:00.000Z"),
    weatherCapturedAt: overrides.weatherCapturedAt ?? null,
    weatherPrecipitation: overrides.weatherPrecipitation ?? null,
    weatherRelativeHumidity2m: overrides.weatherRelativeHumidity2m ?? null,
    weatherTemperature2m: overrides.weatherTemperature2m ?? null,
    weatherWeatherCode: overrides.weatherWeatherCode ?? null,
    weatherWindDirection10m: overrides.weatherWindDirection10m ?? null,
    weatherWindSpeed10m: overrides.weatherWindSpeed10m ?? null,
  };
}

describe("species http integration", () => {
  it("creates a species on an authenticated request", async () => {
    const app = await makeHttpIntegrationApp({
      weatherSnapshotProvider: new StubCurrentWeatherSnapshotProvider(async () =>
        makeCurrentWeatherSnapshot(),
      ),
    });
    const token = await authenticateHttpRequest(app);

    const response = await app.inject({
      method: "POST",
      url: "/species",
      headers: {
        authorization: `Bearer ${token}`,
      },
      payload: {
        commonName: "Lobo-guara",
        scientificName: "Chrysocyon brachyurus",
        category: "Mamifero",
        latitude: -15.793889,
        longitude: -47.882778,
      },
    });

    expect(response.statusCode).toBe(201);

    const body = response.json();

    expect(body.species.commonName).toBe("Lobo-guara");
    expect(body.species.category).toBe("mamifero");
    expect(body.species.location).toEqual({
      latitude: -15.793889,
      longitude: -47.882778,
    });
    expect(body.species.registeredAt).toEqual(expect.any(String));
    expect(body.species.weather).toEqual({
      capturedAt: expect.any(String),
      precipitation: 1.2,
      relativeHumidity2m: 72,
      temperature2m: 24.8,
      weatherCode: 3,
      windDirection10m: 135,
      windSpeed10m: 14.5,
    });

    const persistedSpecies = await prisma.species.findUnique({
      where: {
        id: body.species.id,
      },
    });

    expect(persistedSpecies).not.toBeNull();
    expect(persistedSpecies?.scientificName).toBe("Chrysocyon brachyurus");
    expect(persistedSpecies?.category).toBe("mamifero");
    expect(persistedSpecies?.weatherTemperature2m).toBe(24.8);
  });

  it("creates a species without weather snapshot when the external provider fails", async () => {
    const app = await makeHttpIntegrationApp({
      weatherSnapshotProvider: new StubCurrentWeatherSnapshotProvider(async () => null),
    });
    const token = await authenticateHttpRequest(app);

    const response = await app.inject({
      method: "POST",
      url: "/species",
      headers: {
        authorization: `Bearer ${token}`,
      },
      payload: {
        commonName: "Tamandua-bandeira",
        scientificName: "Myrmecophaga tridactyla",
        category: "Mamifero",
        latitude: -15.793889,
        longitude: -47.882778,
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json().species.weather).toBeNull();
  });

  it("lists public species ordered by registered date", async () => {
    await prisma.species.createMany({
      data: [
        makePersistedSpeciesInput({
          commonName: "Arara azul",
          registeredAt: new Date("2026-05-03T10:00:00.000Z"),
          weatherCapturedAt: new Date("2026-05-05T12:00:00.000Z"),
          weatherPrecipitation: 1.2,
          weatherRelativeHumidity2m: 72,
          weatherTemperature2m: 24.8,
          weatherWeatherCode: 3,
          weatherWindDirection10m: 135,
          weatherWindSpeed10m: 14.5,
        }),
        makePersistedSpeciesInput({
          commonName: "Onca pintada",
          scientificName: "Panthera onca",
          category: "mamifero",
          registeredAt: new Date("2026-05-04T10:00:00.000Z"),
        }),
      ],
    });

    const app = await makeHttpIntegrationApp();
    const response = await app.inject({
      method: "GET",
      url: "/species",
    });

    expect(response.statusCode).toBe(200);

    const body = response.json();

    expect(body.species).toHaveLength(2);
    expect(body.species[0].commonName).toBe("Onca pintada");
    expect(body.species[1].commonName).toBe("Arara azul");
    expect(body.species[1].weather).toEqual({
      capturedAt: expect.any(String),
      precipitation: 1.2,
      relativeHumidity2m: 72,
      temperature2m: 24.8,
      weatherCode: 3,
      windDirection10m: 135,
      windSpeed10m: 14.5,
    });
  });

  it("filters species by normalized category", async () => {
    await prisma.species.createMany({
      data: [
        makePersistedSpeciesInput({
          commonName: "Arara azul",
          category: "ave",
        }),
        makePersistedSpeciesInput({
          commonName: "Lobo-guara",
          scientificName: "Chrysocyon brachyurus",
          category: "mamifero",
        }),
      ],
    });

    const app = await makeHttpIntegrationApp();
    const response = await app.inject({
      method: "GET",
      url: "/species/by-category",
      query: {
        category: "AVE",
      },
    });

    expect(response.statusCode).toBe(200);

    const body = response.json();

    expect(body.species).toHaveLength(1);
    expect(body.species[0].commonName).toBe("Arara azul");
    expect(body.species[0].category).toBe("ave");
  });

  it("searches species by common name and scientific name", async () => {
    await prisma.species.createMany({
      data: [
        makePersistedSpeciesInput({
          commonName: "Arara azul",
          scientificName: "Anodorhynchus hyacinthinus",
        }),
        makePersistedSpeciesInput({
          commonName: "Lobo-guara",
          scientificName: "Chrysocyon brachyurus",
          category: "mamifero",
        }),
      ],
    });

    const app = await makeHttpIntegrationApp();

    const byCommonNameResponse = await app.inject({
      method: "GET",
      url: "/species/search",
      query: {
        searchTerm: "arara",
      },
    });

    const byScientificNameResponse = await app.inject({
      method: "GET",
      url: "/species/search",
      query: {
        searchTerm: "brachyurus",
      },
    });

    expect(byCommonNameResponse.statusCode).toBe(200);
    expect(byCommonNameResponse.json().species).toHaveLength(1);
    expect(byCommonNameResponse.json().species[0].commonName).toBe("Arara azul");

    expect(byScientificNameResponse.statusCode).toBe(200);
    expect(byScientificNameResponse.json().species).toHaveLength(1);
    expect(byScientificNameResponse.json().species[0].commonName).toBe("Lobo-guara");
  });

  it("returns species statistics grouped by category", async () => {
    await prisma.species.createMany({
      data: [
        makePersistedSpeciesInput({
          category: "ave",
        }),
        makePersistedSpeciesInput({
          commonName: "Arara caninde",
          scientificName: "Ara ararauna",
          category: "ave",
        }),
        makePersistedSpeciesInput({
          commonName: "Lobo-guara",
          scientificName: "Chrysocyon brachyurus",
          category: "mamifero",
        }),
      ],
    });

    const app = await makeHttpIntegrationApp();
    const response = await app.inject({
      method: "GET",
      url: "/species/statistics",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      statistics: [
        {
          category: "ave",
          count: 2,
        },
        {
          category: "mamifero",
          count: 1,
        },
      ],
    });
  });

  it("updates a species on an authenticated request", async () => {
    const species = await prisma.species.create({
      data: makePersistedSpeciesInput({
        commonName: "Arara azul",
        weatherCapturedAt: new Date("2026-05-05T12:00:00.000Z"),
        weatherPrecipitation: 1.2,
        weatherRelativeHumidity2m: 72,
        weatherTemperature2m: 24.8,
        weatherWeatherCode: 3,
        weatherWindDirection10m: 135,
        weatherWindSpeed10m: 14.5,
      }),
    });
    const app = await makeHttpIntegrationApp({
      weatherSnapshotProvider: new StubCurrentWeatherSnapshotProvider(async ({ latitude }) =>
        makeCurrentWeatherSnapshot({
          temperature2m: latitude === -20.1 ? 18.3 : 24.8,
          weatherCode: latitude === -20.1 ? 61 : 3,
        }),
      ),
    });
    const token = await authenticateHttpRequest(app);

    const response = await app.inject({
      method: "PATCH",
      url: `/species/${species.id}`,
      headers: {
        authorization: `Bearer ${token}`,
      },
      payload: {
        commonName: "Arara-azul-grande",
        category: "AVE",
        latitude: -20.1,
        longitude: -48.3,
      },
    });

    expect(response.statusCode).toBe(200);

    const body = response.json();

    expect(body.species.commonName).toBe("Arara-azul-grande");
    expect(body.species.category).toBe("ave");
    expect(body.species.weather).toEqual({
      capturedAt: expect.any(String),
      precipitation: 1.2,
      relativeHumidity2m: 72,
      temperature2m: 18.3,
      weatherCode: 61,
      windDirection10m: 135,
      windSpeed10m: 14.5,
    });

    const persistedSpecies = await prisma.species.findUnique({
      where: {
        id: species.id,
      },
    });

    expect(persistedSpecies?.commonName).toBe("Arara-azul-grande");
    expect(persistedSpecies?.category).toBe("ave");
    expect(persistedSpecies?.weatherTemperature2m).toBe(18.3);
  });

  it("returns 400 for an invalid create payload", async () => {
    const app = await makeHttpIntegrationApp();
    const token = await authenticateHttpRequest(app);

    const response = await app.inject({
      method: "POST",
      url: "/species",
      headers: {
        authorization: `Bearer ${token}`,
      },
      payload: {
        commonName: "Lobo-guara",
        scientificName: "Chrysocyon brachyurus",
        category: "mamifero",
        latitude: 100,
        longitude: -47.882778,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().message).toBe("Dados inválidos.");
  });

  it("returns 404 when updating an unknown species", async () => {
    const app = await makeHttpIntegrationApp();
    const token = await authenticateHttpRequest(app);

    const response = await app.inject({
      method: "PATCH",
      url: "/species/5e5978df-88f2-4fb4-8049-6d0bc96f53d0",
      headers: {
        authorization: `Bearer ${token}`,
      },
      payload: {
        commonName: "Arara-azul-grande",
      },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toEqual({
      message: "Espécie não encontrada.",
    });
  });

  it("returns 400 when the location update is incomplete", async () => {
    const species = await prisma.species.create({
      data: makePersistedSpeciesInput(),
    });
    const app = await makeHttpIntegrationApp();
    const token = await authenticateHttpRequest(app);

    const response = await app.inject({
      method: "PATCH",
      url: `/species/${species.id}`,
      headers: {
        authorization: `Bearer ${token}`,
      },
      payload: {
        latitude: -20.1,
      },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({
      message: "Latitude e longitude devem ser informadas juntas na edição da espécie.",
    });
  });
});
