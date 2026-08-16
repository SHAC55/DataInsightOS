import prisma from "../config/database.js";

class OrganizationRepository {
  async findBySlug(slug) {
    return prisma.organization.findUnique({
      where: {
        slug,
      },
    });
  }

  async create(organizationData) {
    return prisma.organization.create({
      data: organizationData,
    });
  }
}

export default new OrganizationRepository();