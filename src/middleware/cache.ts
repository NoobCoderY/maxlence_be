import { Request, Response, NextFunction } from 'express';
import { cacheService } from '../services/CacheService';

export interface CacheOptions {
  ttl?: number;
  keyGenerator?: (req: Request) => string;
  condition?: (req: Request) => boolean;
}

export const cache = (options: CacheOptions = {}) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    // Skip caching if Redis is not available
    if (!(await cacheService.isAvailable())) {
      return next();
    }

    if (options.condition && !options.condition(req)) {
      return next();
    }

    const cacheKey = options.keyGenerator
      ? options.keyGenerator(req)
      : `${req.method}:${req.originalUrl}:${JSON.stringify(req.query)}`;

    try {
      const cachedResponse = await cacheService.getCached(cacheKey);

      if (cachedResponse) {
        res.json(cachedResponse);
        return;
      }

      const originalJson = res.json;

      res.json = function (data: any) {
        cacheService.cache(cacheKey, data, options.ttl).catch((error) => {
          console.error('Cache set error:', error);
        });

        return originalJson.call(this, data);
      };

      next();
    } catch (error) {
      console.error('Cache middleware error:', error);
      next();
    }
  };
};


export const userCache = cache({
  ttl: 300, 
  keyGenerator: (req) =>
    `user:${req.params.id || 'list'}:${JSON.stringify(req.query)}`,
  condition: (req) => req.method === 'GET',
});

export const userListCache = cache({
  ttl: 600, 
  keyGenerator: (req) => {
    const {
      page = 1,
      limit = 10,
      search = '',
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = req.query;
    return `users:${page}:${limit}:${search}:${sortBy}:${sortOrder}`;
  },
  condition: (req) => req.method === 'GET' && req.path === '/users',
});

export const profileCache = cache({
  ttl: 900, 
  keyGenerator: (req) => `profile:${(req as any).user?.id}`,
  condition: (req) => req.method === 'GET',
});
