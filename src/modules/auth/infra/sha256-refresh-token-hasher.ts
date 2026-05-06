import { createHash } from "node:crypto";

import type { RefreshTokenHasher } from "../application/refresh-token-hasher.js";

export class Sha256RefreshTokenHasher implements RefreshTokenHasher {
  async hash(value: string): Promise<string> {
    return createHash("sha256").update(value).digest("hex");
  }
}
