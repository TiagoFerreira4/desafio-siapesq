import { prisma } from "../../lib/prisma.js";
import type { CreateUserInput, UserRecord, UserRepository } from "./user-repository.js";

export class PrismaUserRepository implements UserRepository {
  async findByEmail(email: string): Promise<UserRecord | null> {
    return prisma.user.findUnique({
      where: {
        email,
      },
    });
  }

  async create(data: CreateUserInput): Promise<UserRecord> {
    return prisma.user.create({
      data,
    });
  }
}

