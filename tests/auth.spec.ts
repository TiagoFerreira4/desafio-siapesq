import { afterEach, describe, expect, it } from "vitest";

import { buildApp } from "../src/app.js";
import {
  FakeRefreshTokenGenerator,
  FakeRefreshTokenHasher,
  InMemoryAuthUserRepository,
  InMemoryRefreshTokenRepository,
} from "./modules/auth/support/auth-test-doubles.js";

const appsToClose: Array<Awaited<ReturnType<typeof buildApp>>> = [];

afterEach(async () => {
  await Promise.all(appsToClose.splice(0).map((app) => app.close()));
});

async function makeApp() {
  const app = await buildApp({
    logger: false,
    auth: {
      refreshTokenGenerator: new FakeRefreshTokenGenerator(),
      refreshTokenHasher: new FakeRefreshTokenHasher(),
      refreshTokenRepository: new InMemoryRefreshTokenRepository(),
      userRepository: new InMemoryAuthUserRepository(),
    },
  });

  appsToClose.push(app);

  return app;
}

describe("auth flow", () => {
  it("registers a user and returns auth tokens", async () => {
    const app = await makeApp();

    const response = await app.inject({
      method: "POST",
      url: "/auth/register",
      payload: {
        email: "tiago@example.com",
        password: "123456",
      },
    });

    expect(response.statusCode).toBe(201);

    const body = response.json();

    expect(body.user.email).toBe("tiago@example.com");
    expect(body.token).toEqual(expect.any(String));
    expect(body.refreshToken).toBe("refresh-token-1");
  });

  it("rejects duplicated e-mail", async () => {
    const app = await makeApp();

    await app.inject({
      method: "POST",
      url: "/auth/register",
      payload: {
        email: "tiago@example.com",
        password: "123456",
      },
    });

    const response = await app.inject({
      method: "POST",
      url: "/auth/register",
      payload: {
        email: "tiago@example.com",
        password: "123456",
      },
    });

    expect(response.statusCode).toBe(409);
  });

  it("authenticates and exposes the protected route", async () => {
    const app = await makeApp();

    await app.inject({
      method: "POST",
      url: "/auth/register",
      payload: {
        email: "tiago@example.com",
        password: "123456",
      },
    });

    const loginResponse = await app.inject({
      method: "POST",
      url: "/auth/login",
      payload: {
        email: "tiago@example.com",
        password: "123456",
      },
    });

    expect(loginResponse.statusCode).toBe(200);

    const { token } = loginResponse.json();

    const profileResponse = await app.inject({
      method: "GET",
      url: "/me",
      headers: {
        authorization: `Bearer ${token}`,
      },
    });

    expect(profileResponse.statusCode).toBe(200);
    expect(profileResponse.json().user.email).toBe("tiago@example.com");
  });

  it("refreshes the auth session and rotates the refresh token", async () => {
    const app = await makeApp();

    const registerResponse = await app.inject({
      method: "POST",
      url: "/auth/register",
      payload: {
        email: "tiago@example.com",
        password: "123456",
      },
    });

    const refreshResponse = await app.inject({
      method: "POST",
      url: "/auth/refresh",
      payload: {
        refreshToken: registerResponse.json().refreshToken,
      },
    });

    expect(refreshResponse.statusCode).toBe(200);
    expect(refreshResponse.json().token).toEqual(expect.any(String));
    expect(refreshResponse.json().refreshToken).toBe("refresh-token-2");

    const reusedRefreshResponse = await app.inject({
      method: "POST",
      url: "/auth/refresh",
      payload: {
        refreshToken: registerResponse.json().refreshToken,
      },
    });

    expect(reusedRefreshResponse.statusCode).toBe(401);

    const profileResponse = await app.inject({
      method: "GET",
      url: "/me",
      headers: {
        authorization: `Bearer ${refreshResponse.json().token}`,
      },
    });

    expect(profileResponse.statusCode).toBe(200);
    expect(profileResponse.json().user.email).toBe("tiago@example.com");
  });
});
