import { prisma } from "../../../lib/prisma.js";
import type {
  AuthUser,
  AuthUserRepository,
  CreateAuthUserInput,
} from "../application/auth-user-repository.js";

export class PrismaAuthUserRepository implements AuthUserRepository {
  async findById(id: string): Promise<AuthUser | null> {
    return prisma.user.findUnique({
      where: {
        id,
      },
    });
  }

  async findByEmail(email: string): Promise<AuthUser | null> {
    return prisma.user.findUnique({
      where: {
        email,
      },
    });
  }

  async create(data: CreateAuthUserInput): Promise<AuthUser> {
    return prisma.user.create({
      data,
    });
  }
}
