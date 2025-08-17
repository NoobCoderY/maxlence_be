import { redisManager } from '../config/redis';

export class CacheService {
  static instance: CacheService;

  static getInstance(): CacheService {
    if (!CacheService.instance) {
      CacheService.instance = new CacheService();
    }
    return CacheService.instance;
  }

  async cacheUser(userId: string, userData: any, ttl?: number): Promise<void> {
    const key = `user:${userId}`;
    await redisManager.set(key, JSON.stringify(userData), ttl);
  }

  async getCachedUser(userId: string): Promise<any | null> {
    const key = `user:${userId}`;
    const cached = await redisManager.get(key);
    return cached ? JSON.parse(cached) : null;
  }

  async invalidateUser(userId: string): Promise<void> {
    const key = `user:${userId}`;
    await redisManager.del(key);
    await redisManager.flushPattern(`users:*`);
  }

  async cacheUserList(
    page: number,
    limit: number,
    search: string,
    sortBy: string,
    sortOrder: string,
    data: any,
    ttl?: number
  ): Promise<void> {
    const key = `users:${page}:${limit}:${
      search || 'none'
    }:${sortBy}:${sortOrder}`;
    await redisManager.set(key, JSON.stringify(data), ttl || 600);
  }

  async getCachedUserList(
    page: number,
    limit: number,
    search: string,
    sortBy: string,
    sortOrder: string
  ): Promise<any | null> {
    const key = `users:${page}:${limit}:${
      search || 'none'
    }:${sortBy}:${sortOrder}`;
    const cached = await redisManager.get(key);
    return cached ? JSON.parse(cached) : null;
  }

  async cache(key: string, data: any, ttl?: number): Promise<void> {
    await redisManager.set(key, JSON.stringify(data), ttl);
  }

  async getCached(key: string): Promise<any | null> {
    const cached = await redisManager.get(key);
    return cached ? JSON.parse(cached) : null;
  }

  async invalidate(key: string): Promise<void> {
    await redisManager.del(key);
  }

  async isAvailable(): Promise<boolean> {
    return redisManager.isRedisConnected();
  }
}

export const cacheService = CacheService.getInstance();
