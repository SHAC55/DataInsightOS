import prisma from "../config/database.js";

class UserRepository {
  async findByEmail(email) {
    return prisma.user.findUnique({
      where: {
        email,
      },
    });
  }

  async findById(id) {
    return prisma.user.findUnique({
      where: {
        id,
      },
    });
  }

  async create(userData) {
    return prisma.user.create({
      data: userData,
    });
  }

  async findByIdWithMemberships(id) {
  return prisma.user.findUnique({
    where: {
      id,
    },
    include: {
      memberships: {
        include: {
          organization: true,
        },
      },
    },
  });
}
}

export default new UserRepository();