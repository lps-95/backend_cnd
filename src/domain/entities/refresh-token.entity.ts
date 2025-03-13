// src/domain/entities/refresh-token.entity.ts

export class RefreshToken {
  public readonly id: string;
  public readonly userId: string;
  public readonly token: string;
  public readonly expiresAt: Date;

  private constructor(
    id: string,
    userId: string,
    token: string,
    expiresAt: Date,
  ) {
    this.id = id;
    this.userId = userId;
    this.token = token;
    this.expiresAt = expiresAt;
  }

  static create(
    id: string,
    userId: string,
    token: string,
    expiresAt: Date,
  ): RefreshToken {
    return new RefreshToken(id, userId, token, expiresAt);
  }
}
