import organizationService from "../services/organization.service.js";

import { asyncHandler } from "../utils/asyncHandler.js";

export const getOrganization = asyncHandler(
  async (req, res) => {
    const organization =
      await organizationService.getOrganization(
        req.organizationId,
      );

    return res.status(200).json({
      success: true,
      message: "Organization retrieved successfully",
      data: organization,
    });
  },
);

export const updateOrganization = asyncHandler(
  async (req, res) => {
    const organization =
      await organizationService.updateOrganization(
        req.organizationId,
        req.body,
      );

    return res.status(200).json({
      success: true,
      message: "Organization updated successfully",
      data: organization,
    });
  },
);

export const getMembers = asyncHandler(
  async (req, res) => {
    const members =
      await organizationService.getMembers(
        req.organizationId,
      );

    return res.status(200).json({
      success: true,
      message: "Members retrieved successfully",
      data: members,
    });
  },
);