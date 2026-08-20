import express from "express";

import { adminTest, getMe, login, logout, refresh, register } from "../controllers/auth.controller.js";

import { validate } from "../middleware/validate.middleware.js";

import {
    loginSchema,
  registerSchema,
} from "../validators/auth.validator.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/authorize.middleware.js";

const router = express.Router();

router.post(
  "/register",
  validate(registerSchema),
  register
);

router.post(
  "/login",
  validate(loginSchema),
  login
);

router.post(
  "/refresh",
  refresh,
);

router.post(
  "/logout",
  logout,
);
router.get(
  "/me",
  authenticate,
  getMe,
);

router.get(
  "/admin-test",
  authenticate,
  authorize("OWNER", "ADMIN"),
  adminTest,
);

export default router;