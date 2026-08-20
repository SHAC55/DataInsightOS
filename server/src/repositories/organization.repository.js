import prisma from "../config/database.js";

class OrganizationRepository {
  async findById(id, organizationId) {
    return prisma.organization.findFirst({
      where: {
        id,
        id: organizationId,
      },
    });
  }

  async findBySlug(slug) {
    return prisma.organization.findUnique({
      where: {
        slug,
      },
    });
  }

  async update(id, data) {
    return prisma.organization.update({
      where: {
        id,
      },
      data,
    });
  }

  async getMembers(organizationId) {
    return prisma.membership.findMany({
      where: {
        organizationId,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            isActive: true,
            createdAt: true,
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    });
  }
}

export default new OrganizationRepository();