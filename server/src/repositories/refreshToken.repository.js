import prisma from "../config/database.js";

class RefreshTokenRepository {
  async create(data, db = prisma) {
    return db.refreshToken.create({
      data,
    });
  }

  async findByHash(tokenHash, db = prisma) {
    return db.refreshToken.findUnique({
      where: {
        tokenHash,
      },
    });
  }

  async revokeById(id, db = prisma) {
    return db.refreshToken.update({
      where: {
        id,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  }

  async revokeByHash(tokenHash, db = prisma) {
    return db.refreshToken.updateMany({
      where: {
        tokenHash,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  }

  async revokeAllByUser(userId, db = prisma) {
    return db.refreshToken.updateMany({
      where: {
        userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  }

  async revokeById(id) {
  return prisma.refreshToken.update({
    where: {
      id,
    },
    data: {
      revokedAt: new Date(),
    },
  });
}
}

export default new RefreshTokenRepository();