import { Response, NextFunction } from 'express';
import { UserRole, AuthRequest } from '../types';
import { AuthorizationError } from '../utils/errors';

export const authorize = (...roles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new AuthorizationError('User not authenticated');
    }

    if (!roles.includes(req.user.role)) {
      throw new AuthorizationError('Insufficient permissions');
    }

    next();
  };
};

export const authorizeAdminOrSelf = () => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new AuthorizationError('User not authenticated');
    }

    const targetUserId = req.params.id;
    const currentUserId = req.user.id;
    const isAdmin = req.user.role === UserRole.ADMIN;
    const isSelfEdit = targetUserId === currentUserId;

    if (!isAdmin && !isSelfEdit) {
      throw new AuthorizationError(
        'You can only edit your own profile or need admin privileges'
      );
    }

    next();
  };
};
