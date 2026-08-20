import authService from "../services/auth.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { clearRefreshTokenCookie, setRefreshTokenCookie } from "../utils/cookie.js";

export const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);

  setRefreshTokenCookie(res, result.refreshToken);

  return res.status(201).json({
    success: true,
    message: "Account created successfully",
    data: {
      accessToken: result.accessToken,
      user: result.user,
      organization: result.organization,
      role: result.role,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);

  setRefreshTokenCookie(res, result.refreshToken);

  return res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      accessToken: result.accessToken,

      user: result.user,

      organization: result.organization,

      role: result.role,
    },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  const tokens = await authService.refresh(refreshToken);

  setRefreshTokenCookie(res, tokens.refreshToken);

  return res.status(200).json({
    success: true,
    message: "Token refreshed successfully",
    data: {
      accessToken: tokens.accessToken,
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  await authService.logout(refreshToken);

  clearRefreshTokenCookie(res);

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(
    req.user.sub,
  );

  return res.status(200).json({
    success: true,
    message: "User retrieved successfully",
    data: user,
  });
});

export const adminTest = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "You have admin access",
    data: {
      userId: req.user.sub,
      organizationId: req.user.organizationId,
      role: req.user.role,
    },
  });
});
