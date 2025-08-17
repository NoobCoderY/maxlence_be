import { Router } from 'express';
import { UserController } from '../controllers/UserController';
import {
  authenticate,
  authorize,
  authorizeAdminOrSelf,
  validate,
  upload,
  profileCache,
  userListCache,
} from '../middleware';
import { UserRole } from '../types';
import { updateProfileSchema, paginationSchema } from '../utils/validation';

const router = Router();
const userController = new UserController();


router.get('/profile', authenticate, profileCache, userController.getProfile);


router.put(
  '/profile',
  authenticate,
  upload.single('profileImage'),
  validate(updateProfileSchema),
  userController.updateProfile
);


router.get(
  '/',
  authenticate,
  validate(paginationSchema, 'query'),
  userListCache,
  userController.getAllUsers
);


router.get('/:id', authenticate, userController.getUserById);


router.put(
  '/:id',
  authenticate,
  authorizeAdminOrSelf(),
  upload.single('profileImage'),
  validate(updateProfileSchema),
  userController.updateUserById
);


router.delete(
  '/:id',
  authenticate,
  authorize(UserRole.ADMIN),
  userController.deleteUser
);

export { router as userRoutes };
