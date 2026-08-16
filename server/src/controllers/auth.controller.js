import authService from "../services/auth.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { setRefreshTokenCookie } from "../utils/cookie.js";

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
