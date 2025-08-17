import { Request } from 'express';

declare global {
  namespace Express {
    interface User {
      id: string;
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      profileImage?: string;
      role: UserRole;
      isEmailVerified: boolean;
      emailVerificationToken?: string;
      passwordResetToken?: string;
      passwordResetExpires?: Date;
      googleId?: string;
      refreshToken?: string;
      createdAt: Date;
      updatedAt: Date;
    }
  }
}

export interface User {
  id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  profileImage?: string;
  role: UserRole;
  isEmailVerified: boolean;
  emailVerificationToken?: string;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  googleId?: string;
  refreshToken?: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

export interface AuthRequest extends Request {
  user?: User;
  file?: Express.Multer.File;
}

export interface TokenPayload {
  id: string;
  email: string;
  role: UserRole;
}

export interface PaginationOptions {
  page: number;
  limit: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaginationResult<T> {
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface GoogleProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  picture?: string;
}
