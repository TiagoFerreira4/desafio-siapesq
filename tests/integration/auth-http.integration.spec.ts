import { describe, expect, it } from "vitest";

import { prisma } from "../../src/lib/prisma.js";
import { makeHttpIntegrationApp, registerHttpIntegrationHooks } from "./support/http-integration.js";

registerHttpIntegrationHooks();

describe("auth http integration", () => {
  it("registers a user and persists a hashed refresh token", async () => {
    const app = await makeHttpIntegrationApp();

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

    expect(body.token).toEqual(expect.any(String));
    expect(body.refreshToken).toEqual(expect.any(String));

    const persistedRefreshToken = await prisma.authRefreshToken.findUnique({
      where: {
        userId: body.user.id,
      },
    });

    expect(persistedRefreshToken).not.toBeNull();
    expect(persistedRefreshToken?.tokenHash).not.toBe(body.refreshToken);
  });

  it("refreshes the auth session and invalidates the previous refresh token", async () => {
    const app = await makeHttpIntegrationApp();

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
    expect(refreshResponse.json().refreshToken).toEqual(expect.any(String));
    expect(refreshResponse.json().refreshToken).not.toBe(registerResponse.json().refreshToken);

    const reusedRefreshResponse = await app.inject({
      method: "POST",
      url: "/auth/refresh",
      payload: {
        refreshToken: registerResponse.json().refreshToken,
      },
    });

    expect(reusedRefreshResponse.statusCode).toBe(401);
    expect(reusedRefreshResponse.json()).toEqual({
      message: "Refresh token inválido ou expirado.",
    });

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
