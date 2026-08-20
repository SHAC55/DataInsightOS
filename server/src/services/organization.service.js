import organizationRepository from "../repositories/organization.repository.js";

import { AppError } from "../utils/AppError.js";

class OrganizationService {
  async getOrganization(organizationId) {
    const organization =
      await organizationRepository.findById(organizationId);

    if (!organization) {
      throw new AppError(
        "Organization not found",
        404,
        "ORGANIZATION_NOT_FOUND",
      );
    }

    return organization;
  }

  async updateOrganization(organizationId, data) {
    const organization =
      await organizationRepository.findById(organizationId);

    if (!organization) {
      throw new AppError(
        "Organization not found",
        404,
        "ORGANIZATION_NOT_FOUND",
      );
    }

    const { name } = data;

    const updateData = {};

    if (name !== undefined) {
      updateData.name = name.trim();
    }

    if (Object.keys(updateData).length === 0) {
      throw new AppError(
        "No valid fields provided for update",
        400,
        "NO_UPDATE_FIELDS",
      );
    }

    return organizationRepository.update(
      organizationId,
      updateData,
    );
  }

  async getMembers(organizationId) {
    return organizationRepository.getMembers(
      organizationId,
    );
  }
}

export default new OrganizationService();