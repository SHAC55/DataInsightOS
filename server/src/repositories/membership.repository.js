import prisma from "../config/database.js";

class MembershipRepository {
  async create(membershipData) {
    return prisma.membership.create({
      data: membershipData,
    });
  }

  async findFirstByUser(userId) {
    return prisma.membership.findFirst({
      where: {
        userId,
      },
      include: {
        organization: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });
  }
}

export default new MembershipRepository();