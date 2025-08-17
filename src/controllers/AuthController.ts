import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/UserService';
import { AuthRequest, PaginationOptions } from '../types';

export class AuthController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  register = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { email, password, firstName, lastName } = req.body;
      const profileImage = req.file?.filename;

      const result = await this.userService.register({
        email,
        password,
        firstName,
        lastName,
        profileImage,
      });

      res.status(201).json({
        success: true,
        data: result.user,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  };

  login = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { email, password } = req.body;
      const result = await this.userService.login(email, password);

      res.json({
        success: true,
        data: {
          user: result.user,
          tokens: result.tokens,
        },
        message: 'Login successful',
      });
    } catch (error) {
      next(error);
    }
  };

  verifyEmail = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { token } = req.query;
      const result = await this.userService.verifyEmail(token as string);

      res.json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  };

  forgotPassword = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { email } = req.body;
      const result = await this.userService.forgotPassword(email);

      res.json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  };

  resetPassword = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { token, password } = req.body;
      const result = await this.userService.resetPassword(token, password);

      res.json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  };

  refreshToken = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { refreshToken } = req.body;
      const result = await this.userService.refreshToken(refreshToken);

      res.json({
        success: true,
        data: result.tokens,
        message: 'Token refreshed successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  logout = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'User not authenticated',
        });
        return;
      }

      const result = await this.userService.logout(req.user.id);

      res.json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  };

  createAdmin = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { email, password, firstName, lastName, adminSecret } = req.body;

      const expectedSecret = process.env.ADMIN_CREATION_SECRET;
      if (adminSecret !== expectedSecret) {
        res.status(403).json({
          success: false,
          message: 'Invalid admin creation secret',
        });
        return;
      }

      const result = await this.userService.createAdmin({
        email,
        password,
        firstName,
        lastName,
      });

      res.status(201).json({
        success: true,
        data: result.user,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  };
}
