import { Router } from 'express';
import { authRoutes } from './auth';
import { userRoutes } from './users';
import { oauthRoutes } from './oauth';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/oauth', oauthRoutes);

router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

router.get('/cors-test', (req, res) => {
  res.json({
    success: true,
    message: 'CORS is working! 🎉',
    origin: req.get('Origin') || 'No Origin header',
    timestamp: new Date().toISOString(),
  });
});

export { router as apiRoutes };
