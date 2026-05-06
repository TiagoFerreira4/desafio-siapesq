export interface RefreshTokenRecord {
  createdAt: Date;
  expiresAt: Date;
  id: string;
  tokenHash: string;
  updatedAt: Date;
  userId: string;
}

export interface SaveRefreshTokenInput {
  expiresAt: Date;
  tokenHash: string;
  userId: string;
}

export interface RefreshTokenRepository {
  findByTokenHash(tokenHash: string): Promise<RefreshTokenRecord | null>;
  findByUserId(userId: string): Promise<RefreshTokenRecord | null>;
  save(data: SaveRefreshTokenInput): Promise<RefreshTokenRecord>;
}
