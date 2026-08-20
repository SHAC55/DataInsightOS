import { AppError } from "../utils/AppError.js";

export const requireOrganization = (req, res, next) => {
  if (!req.user?.organizationId) {
    return next(
      new AppError(
        "Organization context is required",
        403,
        "ORGANIZATION_CONTEXT_REQUIRED",
      ),
    );
  }

  req.organizationId = req.user.organizationId;

  next();
};