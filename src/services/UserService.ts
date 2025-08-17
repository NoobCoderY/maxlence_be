import { User } from '../models/User';
import {
  UserRole,
  PaginationOptions,
  PaginationResult,
  GoogleProfile,
} from '../types';
import {
  hashPassword,
  comparePassword,
  generateRandomToken,
} from '../utils/password';
import { generateTokens } from '../utils/jwt';
import { emailService } from '../utils/email';
import { cacheService } from './CacheService';
import {
  ValidationError,
  AuthenticationError,
  ConflictError,
  NotFoundError,
} from '../utils/errors';
import { Op } from 'sequelize';

export class UserService {
  async register(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    profileImage?: string;
  }): Promise<{ user: any; message: string }> {
    const existingUser = await User.findOne({
      where: { email: userData.email },
    });
    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    const hashedPassword = await hashPassword(userData.password);

    const emailVerificationToken = generateRandomToken();

    // Cache the email verification token using generic cache method
    await cacheService.cache(
      `email_verification:${emailVerificationToken}`,
      userData.email,
      86400 // 24 hours
    );

    const user = await User.create({
      ...userData,
      password: hashedPassword,
      emailVerificationToken,
      role: UserRole.USER,
      isEmailVerified: false,
    });

    await emailService.sendVerificationEmail(
      user.email,
      emailVerificationToken
    );

    return {
      user: user.toSafeObjectWithImageUrl(),
      message:
        'User registered successfully. Please check your email to verify your account.',
    };
  }

  async login(
    email: string,
    password: string
  ): Promise<{ user: any; tokens: any }> {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new AuthenticationError('Invalid credentials');
    }

    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw new AuthenticationError('Invalid credentials');
    }

    if (!user.isEmailVerified) {
      throw new AuthenticationError(
        'Please verify your email before logging in'
      );
    }

    const tokens = generateTokens({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    await user.update({ refreshToken: tokens.refreshToken });

   
    await cacheService.cache(`session:${user.id}`, {
      tokens,
      loginTime: new Date(),
    });

    await cacheService.cacheUser(user.id, user.toSafeObjectWithImageUrl());

    return {
      user: user.toSafeObjectWithImageUrl(),
      tokens,
    };
  }

  async verifyEmail(token: string) {
    const cachedUserId = await cacheService.getCached(
      `email_verification:${token}`
    );

    let user;
    if (cachedUserId) {
      user = await User.findOne({ where: { email: cachedUserId } });
    } else {
      user = await User.findOne({ where: { emailVerificationToken: token } });
    }

    if (!user) {
      throw new ValidationError('Invalid verification token');
    }

    await user.update({
      isEmailVerified: true,
      emailVerificationToken: undefined,
    });

    // Invalidate the token cache
    await cacheService.invalidate(`email_verification:${token}`);

    // Update user cache
    await cacheService.cacheUser(user.id, user.toSafeObjectWithImageUrl());

    return { message: 'Email verified successfully' };
  }

  async forgotPassword(email: string) {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return {
        message: 'If the email exists, a password reset link has been sent',
      };
    }

    const resetToken = generateRandomToken();
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000);

    await user.update({
      passwordResetToken: resetToken,
      passwordResetExpires: resetExpires,
    });

    await cacheService.cache(`password_reset:${resetToken}`, user.id, 3600);

    await emailService.sendPasswordResetEmail(user.email, resetToken);

    return {
      message: 'If the email exists, a password reset link has been sent',
    };
  }

  async resetPassword(token: string, newPassword: string) {
    const cachedUserId = await cacheService.getCached(
      `password_reset:${token}`
    );

    let user;
    if (cachedUserId) {
      user = await User.findByPk(cachedUserId);
    } else {
      user = await User.findOne({
        where: {
          passwordResetToken: token,
          passwordResetExpires: { [Op.gt]: new Date() },
        },
      });
    }

    if (!user) {
      throw new ValidationError('Invalid or expired reset token');
    }

    const hashedPassword = await hashPassword(newPassword);

    await user.update({
      password: hashedPassword,
      passwordResetToken: undefined,
      passwordResetExpires: undefined,
    });

    await cacheService.invalidate(`password_reset:${token}`);

    await cacheService.invalidateUser(user.id);

    return { message: 'Password reset successfully' };
  }

  async refreshToken(refreshToken: string) {
    const user = await User.findOne({ where: { refreshToken } });
    if (!user) {
      throw new AuthenticationError('Invalid refresh token');
    }

    const tokens = generateTokens({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    await user.update({ refreshToken: tokens.refreshToken });

    return { tokens };
  }

  async getProfile(userId: string): Promise<any> {
    const cachedUser = await cacheService.getCached(`user_profile:${userId}`);
    if (cachedUser) {
      return cachedUser;
    }

    const user = await User.findByPk(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    const userProfile = user.toSafeObjectWithImageUrl();

    await cacheService.cache(`user_profile:${userId}`, userProfile);

    return userProfile;
  }

  async updateProfile(
    userId: string,
    updateData: {
      firstName?: string;
      lastName?: string;
      email?: string;
      profileImage?: string;
    }
  ): Promise<any> {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (
      updateData.email &&
      updateData.email.toLowerCase() !== user.email.toLowerCase()
    ) {
      const existingUser = await User.findOne({
        where: {
          email: updateData.email.toLowerCase(),
          id: { [Op.ne]: userId },
        },
      });
      if (existingUser) {
        throw new ConflictError('Email already in use');
      }

      updateData.email = updateData.email.toLowerCase();
    }

    await user.update(updateData);

    const updatedProfile = user.toSafeObjectWithImageUrl();

    await cacheService.cacheUser(userId, updatedProfile);
    await cacheService.cache(`user_profile:${userId}`, updatedProfile);

    await cacheService.invalidate(`users:*`);

    return updatedProfile;
  }

  async getAllUsers(
    options: PaginationOptions
  ): Promise<PaginationResult<any>> {
    const { page, limit, search, sortBy, sortOrder } = options;

    const cacheKey = `users:${page}:${limit}:${
      search || 'none'
    }:${sortBy}:${sortOrder}`;
    const cachedResult = await cacheService.getCachedUserList(
      page,
      limit,
      search || '',
      sortBy || 'createdAt',
      sortOrder || 'DESC'
    );

    if (cachedResult) {
      return cachedResult;
    }

    const offset = (page - 1) * limit;

    const whereCondition: any = {};

    if (search) {
      whereCondition[Op.or] = [
        { firstName: { [Op.like]: `%${search}%` } },
        { lastName: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows } = await User.findAndCountAll({
      where: whereCondition,
      limit,
      offset,
      order: [[sortBy || 'createdAt', sortOrder || 'DESC']],
      attributes: {
        exclude: [
          'password',
          'emailVerificationToken',
          'passwordResetToken',
          'refreshToken',
        ],
      },
    });

    const totalPages = Math.ceil(count / limit);

    const result = {
      data: rows.map((user) => user.toSafeObjectWithImageUrl()),
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: count,
        itemsPerPage: limit,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };

    await cacheService.cacheUserList(
      page,
      limit,
      search || '',
      sortBy || 'createdAt',
      sortOrder || 'DESC',
      result,
      600
    );

    return result;
  }

  async deleteUser(adminId: string, userId: string) {
    if (adminId === userId) {
      throw new ValidationError('Cannot delete your own account');
    }

    const user = await User.findByPk(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    await user.destroy();

    await cacheService.invalidateUser(userId);
    await cacheService.invalidate(`users:*`);

    return { message: 'User deleted successfully' };
  }

  async googleAuth(
    profile: GoogleProfile
  ): Promise<{ user: any; tokens: any }> {
    let user = await User.findOne({
      where: {
        [Op.or]: [{ googleId: profile.id }, { email: profile.email }],
      },
    });

    if (user) {
      if (!user.googleId) {
        await user.update({ googleId: profile.id });
      }
    } else {
      user = await User.create({
        email: profile.email,
        firstName: profile.firstName,
        lastName: profile.lastName,
        profileImage: profile?.picture,
        googleId: profile.id,
        password: generateRandomToken(),
        role: UserRole.USER,
        isEmailVerified: true,
      });
    }

    const tokens = generateTokens({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    await user.update({ refreshToken: tokens.refreshToken });

    return {
      user: user.toSafeObjectWithImageUrl(),
      tokens,
    };
  }

  async logout(userId: string) {
    const user = await User.findByPk(userId);
    if (user) {
      await user.update({ refreshToken: undefined });
    }

    await cacheService.invalidate(`session:${userId}`);

    return { message: 'Logged out successfully' };
  }

  async createAdmin(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }): Promise<{ user: any; message: string }> {
    const existingUser = await User.findOne({
      where: { email: userData.email },
    });
    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    const hashedPassword = await hashPassword(userData.password);

    const user = await User.create({
      email: userData.email,
      password: hashedPassword,
      firstName: userData.firstName,
      lastName: userData.lastName,
      role: UserRole.ADMIN,
      isEmailVerified: true,
    });

    const { accessToken, refreshToken } = generateTokens({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    await user.update({ refreshToken });

    await cacheService.cache(`session:${user.id}`, {
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
    });

    const userResponse = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
      profileImage: user.profileImage,
      accessToken,
      refreshToken,
    };

    return {
      user: userResponse,
      message: 'Admin account created successfully',
    };
  }
}
