import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { validate, upload } from '../middleware';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../utils/validation';

const router = Router();
const authController = new AuthController();

router.post(
  '/register',
  upload.single('profileImage'),
  validate(registerSchema),
  authController.register
);


router.post(
  '/signup',
  upload.single('profileImage'),
  validate(registerSchema),
  authController.register
);

router.post('/login', validate(loginSchema), authController.login);

router.get('/verify-email', authController.verifyEmail);

router.post(
  '/forgot-password',
  validate(forgotPasswordSchema),
  authController.forgotPassword
);

router.post(
  '/reset-password',
  validate(resetPasswordSchema),
  authController.resetPassword
);

router.post('/refresh-token', authController.refreshToken);

router.post('/logout', authController.logout);

router.post('/create-admin', authController.createAdmin);

export { router as authRoutes };
