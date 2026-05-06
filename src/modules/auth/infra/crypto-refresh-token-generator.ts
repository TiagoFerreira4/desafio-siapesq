import { randomBytes } from "node:crypto";

import type { RefreshTokenGenerator } from "../application/refresh-token-generator.js";

export class CryptoRefreshTokenGenerator implements RefreshTokenGenerator {
  async generate(): Promise<string> {
    return randomBytes(48).toString("hex");
  }
}
