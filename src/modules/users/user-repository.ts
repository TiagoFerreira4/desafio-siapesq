export interface CreateUserInput {
  email: string;
  passwordHash: string;
}

export interface UserRecord extends CreateUserInput {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserRepository {
  findByEmail(email: string): Promise<UserRecord | null>;
  create(data: CreateUserInput): Promise<UserRecord>;
}
