import bcrypt from "bcryptjs";

import prisma from "../config/database.js";

import { hashToken } from "../utils/token.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.js";

import refreshTokenRepository from "../repositories/refreshToken.repository.js";

import userRepository from "../repositories/user.repository.js";
import organizationRepository from "../repositories/organization.repository.js";
import membershipRepository from "../repositories/membership.repository.js";

import { AppError } from "../utils/AppError.js";
import { createSlug } from "../utils/slug.js";

class AuthService {
  async register(userData) {
    const { email, password, firstName, lastName, organizationName } = userData;

    // 1. Check existing user
    const existingUser = await userRepository.findByEmail(email);

    if (existingUser) {
      throw new AppError(
        "Email is already registered",
        409,
        "EMAIL_ALREADY_EXISTS",
      );
    }

    // 2. Create organization slug
    const slug = createSlug(organizationName);

    // 3. Check organization slug
    const existingOrganization = await organizationRepository.findBySlug(slug);

    if (existingOrganization) {
      throw new AppError(
        "Organization name is already taken",
        409,
        "ORGANIZATION_ALREADY_EXISTS",
      );
    }

    // 4. Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // 5. Create User + Organization + Membership
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          firstName,
          lastName,
        },
      });

      const organization = await tx.organization.create({
        data: {
          name: organizationName,
          slug,
        },
      });

      const membership = await tx.membership.create({
        data: {
          userId: user.id,
          organizationId: organization.id,
          role: "OWNER",
        },
      });

      return {
        user,
        organization,
        membership,
      };
    });

    // 6. Generate access + refresh tokens
    const tokens = await this.createTokenPair({
      userId: result.user.id,
      organizationId: result.organization.id,
      membershipId: result.membership.id,
      role: result.membership.role,
    });

    // 7. Return safe data + tokens
    return {
      user: {
        id: result.user.id,
        email: result.user.email,
        firstName: result.user.firstName,
        lastName: result.user.lastName,
      },

      organization: {
        id: result.organization.id,
        name: result.organization.name,
        slug: result.organization.slug,
      },

      role: result.membership.role,

      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async login(credentials) {
    const { email, password } = credentials;

    // Find user
    const user = await userRepository.findByEmail(email);

    if (!user) {
      throw new AppError(
        "Invalid email or password",
        401,
        "INVALID_CREDENTIALS",
      );
    }

    // Check account status
    if (!user.isActive) {
      throw new AppError(
        "Your account has been deactivated",
        403,
        "ACCOUNT_DEACTIVATED",
      );
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new AppError(
        "Invalid email or password",
        401,
        "INVALID_CREDENTIALS",
      );
    }

    // Find user's organization membership
    const membership = await membershipRepository.findFirstByUser(user.id);

    if (!membership) {
      throw new AppError(
        "User does not belong to an organization",
        403,
        "NO_ORGANIZATION",
      );
    }

    const tokens = await this.createTokenPair({
      userId: user.id,
      organizationId: membership.organizationId,
      membershipId: membership.id,
      role: membership.role,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },

      organization: {
        id: membership.organization.id,
        name: membership.organization.name,
        slug: membership.organization.slug,
      },

      role: membership.role,

      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async createTokenPair({ userId, organizationId, membershipId, role }) {
    const accessToken = generateAccessToken({
      sub: userId,
      organizationId,
      membershipId,
      role,
    });

    const refreshToken = generateRefreshToken({
      sub: userId,
    });

    const tokenHash = hashToken(refreshToken);

    const expiresAt = new Date();

    expiresAt.setDate(expiresAt.getDate() + 7);

    await refreshTokenRepository.create({
      tokenHash,
      userId,
      expiresAt,
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  async refresh(refreshToken) {
  // 1. Check token exists
  if (!refreshToken) {
    throw new AppError(
      "Refresh token is required",
      401,
      "REFRESH_TOKEN_REQUIRED",
    );
  }

  console.log("REFRESH TOKEN:", refreshToken);

  // 2. Verify JWT
  let payload;

  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (error) {
    throw new AppError(
      "Invalid or expired refresh token",
      401,
      "INVALID_REFRESH_TOKEN",
    );
  }

  // 3. Hash token
  const tokenHash = hashToken(refreshToken);

  // 4. Find token in database
  const storedToken =
    await refreshTokenRepository.findByHash(tokenHash);

  if (!storedToken) {
    throw new AppError(
      "Refresh token is invalid",
      401,
      "INVALID_REFRESH_TOKEN",
    );
  }

  // 5. Check if token was already revoked
  if (storedToken.revokedAt) {
    throw new AppError(
      "Refresh token has been revoked",
      401,
      "REFRESH_TOKEN_REVOKED",
    );
  }

  // 6. Check database expiration
  if (storedToken.expiresAt < new Date()) {
    throw new AppError(
      "Refresh token has expired",
      401,
      "REFRESH_TOKEN_EXPIRED",
    );
  }

  // 7. Make sure token belongs to the user
  if (storedToken.userId !== payload.sub) {
    throw new AppError(
      "Invalid refresh token",
      401,
      "INVALID_REFRESH_TOKEN",
    );
  }

  // 8. Find user's membership
  const membership =
    await membershipRepository.findFirstByUser(
      storedToken.userId,
    );

  if (!membership) {
    throw new AppError(
      "User does not belong to an organization",
      403,
      "NO_ORGANIZATION",
    );
  }

  // 9. Revoke old refresh token
  await refreshTokenRepository.revokeById(
    storedToken.id,
  );

  // 10. Generate new token pair
  const tokens = await this.createTokenPair({
    userId: storedToken.userId,
    organizationId: membership.organizationId,
    membershipId: membership.id,
    role: membership.role,
  });

  return tokens;
  }

  async logout(refreshToken) {
  if (!refreshToken) {
    return;
  }

  const tokenHash = hashToken(refreshToken);

  await refreshTokenRepository.revokeByHash(tokenHash);
  }

  async logoutAll(userId) {
  await refreshTokenRepository.revokeAllByUser(userId);
  }

  async getCurrentUser(userId) {
  const user = await userRepository.findByIdWithMemberships(userId);

  if (!user) {
    throw new AppError(
      "User not found",
      404,
      "USER_NOT_FOUND",
    );
  }

  if (!user.isActive) {
    throw new AppError(
      "Your account has been deactivated",
      403,
      "ACCOUNT_DEACTIVATED",
    );
  }

  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,

    organizations: user.memberships.map((membership) => ({
      id: membership.organization.id,
      name: membership.organization.name,
      slug: membership.organization.slug,
      role: membership.role,
      membershipId: membership.id,
    })),
  };
}
}

export default new AuthService();
