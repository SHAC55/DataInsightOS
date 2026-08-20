import express from "express";

import {
  getOrganization,
  updateOrganization,
  getMembers,
} from "../controllers/organization.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";

import { requireOrganization } from "../middleware/organization.middleware.js";

import { authorize } from "../middleware/authorize.middleware.js";

const router = express.Router();

router.get(
  "/",
  authenticate,
  requireOrganization,
  getOrganization,
);

router.patch(
  "/",
  authenticate,
  requireOrganization,
  authorize("OWNER"),
  updateOrganization,
);

router.get(
  "/members",
  authenticate,
  requireOrganization,
  getMembers,
);

export default router;