import { afterEach, describe, expect, it } from "vitest";

import { buildApp } from "../src/app.js";
import {
  FakeRefreshTokenGenerator,
  FakeRefreshTokenHasher,
  InMemoryAuthUserRepository,
  InMemoryRefreshTokenRepository,
} from "./modules/auth/support/auth-test-doubles.js";
import { InMemorySpeciesRepository } from "./modules/species/support/in-memory-species-repository.js";
import {
  makeSpecies,
  makeSpeciesWeatherSnapshot,
} from "./modules/species/support/species-fixtures.js";
import {
  makeCurrentWeatherSnapshot,
  StubCurrentWeatherSnapshotProvider,
} from "./modules/species/support/weather-snapshot-provider-stubs.js";

const appsToClose: Array<Awaited<ReturnType<typeof buildApp>>> = [];

afterEach(async () => {
  await Promise.all(appsToClose.splice(0).map((app) => app.close()));
});

async function makeApp() {
  const speciesRepository = new InMemorySpeciesRepository();
  const weatherSnapshotProvider = new StubCurrentWeatherSnapshotProvider(async ({ latitude }) =>
    makeCurrentWeatherSnapshot({
      temperature2m: latitude === -20.1 ? 18.3 : 24.8,
      weatherCode: latitude === -20.1 ? 61 : 3,
    }),
  );

  const app = await buildApp({
    logger: false,
    auth: {
      refreshTokenGenerator: new FakeRefreshTokenGenerator(),
      refreshTokenHasher: new FakeRefreshTokenHasher(),
      refreshTokenRepository: new InMemoryRefreshTokenRepository(),
      userRepository: new InMemoryAuthUserRepository(),
    },
    species: {
      speciesRepository,
      weatherSnapshotProvider,
    },
  });

  appsToClose.push(app);

  return {
    app,
    speciesRepository,
  };
}

async function authenticate(app: Awaited<ReturnType<typeof buildApp>>) {
  const response = await app.inject({
    method: "POST",
    url: "/auth/register",
    payload: {
      email: "species@example.com",
      password: "123456",
    },
  });

  return response.json().token as string;
}

describe("species http", () => {
  it("creates a species on an authenticated request", async () => {
    const { app } = await makeApp();
    const token = await authenticate(app);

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
  });

  it("rejects species creation without authentication", async () => {
    const { app } = await makeApp();

    const response = await app.inject({
      method: "POST",
      url: "/species",
      payload: {
        commonName: "Lobo-guara",
        scientificName: "Chrysocyon brachyurus",
        category: "mamifero",
        latitude: -15.793889,
        longitude: -47.882778,
      },
    });

    expect(response.statusCode).toBe(401);
  });

  it("lists public species ordered by registered date", async () => {
    const { app, speciesRepository } = await makeApp();

    await speciesRepository.create(
      makeSpecies({
        commonName: "Arara azul",
        registeredAt: new Date("2026-05-03T10:00:00.000Z"),
      }),
    );

    await speciesRepository.create(
      makeSpecies({
        commonName: "Onca pintada",
        registeredAt: new Date("2026-05-04T10:00:00.000Z"),
      }),
    );

    const response = await app.inject({
      method: "GET",
      url: "/species",
    });

    expect(response.statusCode).toBe(200);

    const body = response.json();

    expect(body.species).toHaveLength(2);
    expect(body.species[0].commonName).toBe("Onca pintada");
    expect(body.species[1].commonName).toBe("Arara azul");
  });

  it("searches species by common or scientific name", async () => {
    const { app, speciesRepository } = await makeApp();

    await speciesRepository.create(
      makeSpecies({
        commonName: "Arara azul",
        scientificName: "Anodorhynchus hyacinthinus",
        weatherSnapshot: makeSpeciesWeatherSnapshot(),
      }),
    );

    await speciesRepository.create(
      makeSpecies({
        commonName: "Lobo-guara",
        scientificName: "Chrysocyon brachyurus",
      }),
    );

    const response = await app.inject({
      method: "GET",
      url: "/species/search",
      query: {
        searchTerm: "brachyurus",
      },
    });

    expect(response.statusCode).toBe(200);

    const body = response.json();

    expect(body.species).toHaveLength(1);
    expect(body.species[0].commonName).toBe("Lobo-guara");
    expect(body.species[0].weather).toBeNull();
  });

  it("filters species by category", async () => {
    const { app, speciesRepository } = await makeApp();

    await speciesRepository.create(
      makeSpecies({
        commonName: "Arara azul",
        category: "ave",
      }),
    );

    await speciesRepository.create(
      makeSpecies({
        commonName: "Lobo-guara",
        category: "mamifero",
      }),
    );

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
    expect(body.species[0].category).toBe("ave");
  });

  it("returns species statistics by category", async () => {
    const { app, speciesRepository } = await makeApp();

    await speciesRepository.create(
      makeSpecies({
        category: "ave",
      }),
    );

    await speciesRepository.create(
      makeSpecies({
        commonName: "Arara caninde",
        category: "ave",
      }),
    );

    await speciesRepository.create(
      makeSpecies({
        commonName: "Lobo-guara",
        category: "mamifero",
      }),
    );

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
    const { app, speciesRepository } = await makeApp();
    const token = await authenticate(app);
    const species = await speciesRepository.create(
      makeSpecies({
        commonName: "Arara azul",
      }),
    );

    const response = await app.inject({
      method: "PATCH",
      url: `/species/${species.getId()}`,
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
  });

  it("rejects species update without authentication", async () => {
    const { app, speciesRepository } = await makeApp();
    const species = await speciesRepository.create(makeSpecies());

    const response = await app.inject({
      method: "PATCH",
      url: `/species/${species.getId()}`,
      payload: {
        commonName: "Arara-azul-grande",
      },
    });

    expect(response.statusCode).toBe(401);
  });

  it("returns 404 when updating an unknown species", async () => {
    const { app } = await makeApp();
    const token = await authenticate(app);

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

  it("returns 400 for an invalid create payload", async () => {
    const { app } = await makeApp();
    const token = await authenticate(app);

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

  it("returns 400 when the location update is incomplete", async () => {
    const { app, speciesRepository } = await makeApp();
    const token = await authenticate(app);
    const species = await speciesRepository.create(makeSpecies());

    const response = await app.inject({
      method: "PATCH",
      url: `/species/${species.getId()}`,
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
