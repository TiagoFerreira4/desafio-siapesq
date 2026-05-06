export interface CreateAuthUserInput {
  email: string;
  passwordHash: string;
}

export interface AuthUser extends CreateAuthUserInput {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthUserRepository {
  findById(id: string): Promise<AuthUser | null>;
  findByEmail(email: string): Promise<AuthUser | null>;
  create(data: CreateAuthUserInput): Promise<AuthUser>;
}
