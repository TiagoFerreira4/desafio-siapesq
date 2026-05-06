import { prisma } from "../../../lib/prisma.js";
import type {
  RefreshTokenRecord,
  RefreshTokenRepository,
  SaveRefreshTokenInput,
} from "../application/refresh-token-repository.js";

export class PrismaRefreshTokenRepository implements RefreshTokenRepository {
  async findByTokenHash(tokenHash: string): Promise<RefreshTokenRecord | null> {
    return prisma.authRefreshToken.findUnique({
      where: {
        tokenHash,
      },
    });
  }

  async findByUserId(userId: string): Promise<RefreshTokenRecord | null> {
    return prisma.authRefreshToken.findUnique({
      where: {
        userId,
      },
    });
  }

  async save(data: SaveRefreshTokenInput): Promise<RefreshTokenRecord> {
    return prisma.authRefreshToken.upsert({
      where: {
        userId: data.userId,
      },
      update: {
        tokenHash: data.tokenHash,
        expiresAt: data.expiresAt,
      },
      create: data,
    });
  }
}
