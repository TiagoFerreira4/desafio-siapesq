import { afterEach, describe, expect, it } from "vitest";

import { buildApp } from "../src/app.js";
import {
  FakeRefreshTokenGenerator,
  FakeRefreshTokenHasher,
  InMemoryAuthUserRepository,
  InMemoryRefreshTokenRepository,
} from "./modules/auth/support/auth-test-doubles.js";
import { InMemorySpeciesRepository } from "./modules/species/support/in-memory-species-repository.js";
import { StubCurrentWeatherSnapshotProvider } from "./modules/species/support/weather-snapshot-provider-stubs.js";

const appsToClose: Array<Awaited<ReturnType<typeof buildApp>>> = [];

afterEach(async () => {
  await Promise.all(appsToClose.splice(0).map((app) => app.close()));
});

async function makeApp(docsEnabled: boolean) {
  const app = await buildApp({
    logger: false,
    docs: {
      enabled: docsEnabled,
    },
    auth: {
      refreshTokenGenerator: new FakeRefreshTokenGenerator(),
      refreshTokenHasher: new FakeRefreshTokenHasher(),
      refreshTokenRepository: new InMemoryRefreshTokenRepository(),
      userRepository: new InMemoryAuthUserRepository(),
    },
    species: {
      speciesRepository: new InMemorySpeciesRepository(),
      weatherSnapshotProvider: new StubCurrentWeatherSnapshotProvider(async () => null),
    },
  });

  appsToClose.push(app);

  return app;
}

describe("swagger docs", () => {
  it("exposes the UI and openapi document when enabled", async () => {
    const app = await makeApp(true);

    const uiResponse = await app.inject({
      method: "GET",
      url: "/docs/",
    });

    expect(uiResponse.statusCode).toBe(200);

    const documentResponse = await app.inject({
      method: "GET",
      url: "/docs/json",
    });

    expect(documentResponse.statusCode).toBe(200);

    const document = documentResponse.json();

    expect(document.paths["/auth/login"]).toBeDefined();
    expect(document.paths["/auth/refresh"]).toBeDefined();
    expect(document.paths["/species"]).toBeDefined();
    expect(document.paths["/species/{id}"]).toBeDefined();
    expect(document.paths["/species"].post.security).toEqual([{ bearerAuth: [] }]);
    expect(document.paths["/me"].get.security).toEqual([{ bearerAuth: [] }]);
    expect(document.components.securitySchemes.bearerAuth).toEqual({
      type: "http",
      scheme: "bearer",
      bearerFormat: "JWT",
    });
    expect(
      document.paths["/auth/login"].post.responses["200"].content["application/json"].schema
        .properties.refreshToken,
    ).toBeDefined();
    expect(
      document.paths["/species"].post.responses["201"].content["application/json"].schema.properties
        .species.properties.weather,
    ).toBeDefined();
  });

  it("does not expose docs when disabled", async () => {
    const app = await makeApp(false);

    const uiResponse = await app.inject({
      method: "GET",
      url: "/docs/",
    });

    const documentResponse = await app.inject({
      method: "GET",
      url: "/docs/json",
    });

    expect(uiResponse.statusCode).toBe(404);
    expect(documentResponse.statusCode).toBe(404);
  });
});
