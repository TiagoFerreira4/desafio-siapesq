import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it } from "vitest";

import { buildApp } from "../src/app.js";
import type { CreateUserInput, UserRecord, UserRepository } from "../src/modules/users/user-repository.js";

class InMemoryUserRepository implements UserRepository {
  private users: UserRecord[] = [];

  async findByEmail(email: string): Promise<UserRecord | null> {
    return this.users.find((user) => user.email === email) ?? null;
  }

  async create(data: CreateUserInput): Promise<UserRecord> {
    const user: UserRecord = {
      id: randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
      ...data,
    };

    this.users.push(user);

    return user;
  }
}

const appsToClose: Array<Awaited<ReturnType<typeof buildApp>>> = [];

afterEach(async () => {
  await Promise.all(appsToClose.splice(0).map((app) => app.close()));
});

async function makeApp() {
  const app = await buildApp({
    userRepository: new InMemoryUserRepository(),
    logger: false,
  });

  appsToClose.push(app);

  return app;
}

describe("auth flow", () => {
  it("registers a user and returns a token", async () => {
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
});
