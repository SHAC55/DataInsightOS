import { AppError } from "./AppError.js";

export const getOrganizationId = (req) => {
  const organizationId = req.user?.organizationId;

  if (!organizationId) {
    throw new AppError(
      "Organization context is required",
      403,
      "ORGANIZATION_CONTEXT_REQUIRED",
    );
  }

  return organizationId;
};