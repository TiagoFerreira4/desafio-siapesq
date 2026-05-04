import { compare, hash } from "bcryptjs";

import type { PasswordHasher } from "../application/password-hasher.js";

export class BcryptPasswordHasher implements PasswordHasher {
  constructor(private readonly saltRounds: number) {}

  async hash(value: string): Promise<string> {
    return hash(value, this.saltRounds);
  }

  async compare(value: string, valueHash: string): Promise<boolean> {
    return compare(value, valueHash);
  }
}
