import { createClient, RedisClientType } from 'redis';
import { config } from './index';

class RedisManager {
  private client: RedisClientType;
  private isConnected: boolean = false;

  constructor() {
    const redisConfig: any = {
      socket: {
        host: config.redis.host,
        port: config.redis.port,
      },
      database: config.redis.db,
    };

    this.client = createClient(redisConfig);

    this.client.on('error', (err) => {
      console.error('Redis Client Error:', err);
      this.isConnected = false;
    });

    this.client.on('connect', () => {
      console.log('Redis Client Connected');
      this.isConnected = true;
    });

    this.client.on('disconnect', () => {
      console.log('Redis Client Disconnected');
      this.isConnected = false;
    });
  }

  async connect(): Promise<void> {
    try {
      await this.client.connect();
    } catch (error) {
      console.error('Failed to connect to Redis:', error);
      // Don't exit process, just continue without cache
    }
  }

  async disconnect(): Promise<void> {
    try {
      await this.client.disconnect();
    } catch (error) {
      console.error('Error disconnecting from Redis:', error);
    }
  }

  getClient(): RedisClientType {
    return this.client;
  }

  isRedisConnected(): boolean {
    return this.isConnected;
  }

  // Cache methods
  async get(key: string): Promise<string | null> {
    if (!this.isConnected) return null;

    try {
      const fullKey = `${config.redis.keyPrefix}${key}`;
      return await this.client.get(fullKey);
    } catch (error) {
      console.error('Redis GET error:', error);
      return null;
    }
  }

  async set(key: string, value: string, ttl?: number): Promise<boolean> {
    if (!this.isConnected) return false;

    try {
      const fullKey = `${config.redis.keyPrefix}${key}`;
      const expiry = ttl || config.redis.ttl;

      await this.client.setEx(fullKey, expiry, value);
      return true;
    } catch (error) {
      console.error('Redis SET error:', error);
      return false;
    }
  }

  async del(key: string): Promise<boolean> {
    if (!this.isConnected) return false;

    try {
      const fullKey = `${config.redis.keyPrefix}${key}`;
      await this.client.del(fullKey);
      return true;
    } catch (error) {
      console.error('Redis DEL error:', error);
      return false;
    }
  }

  async exists(key: string): Promise<boolean> {
    if (!this.isConnected) return false;

    try {
      const fullKey = `${config.redis.keyPrefix}${key}`;
      const result = await this.client.exists(fullKey);
      return result === 1;
    } catch (error) {
      console.error('Redis EXISTS error:', error);
      return false;
    }
  }

  async flushPattern(pattern: string): Promise<boolean> {
    if (!this.isConnected) return false;

    try {
      const fullPattern = `${config.redis.keyPrefix}${pattern}`;
      const keys = await this.client.keys(fullPattern);

      if (keys.length > 0) {
        await this.client.del(keys);
      }

      return true;
    } catch (error) {
      console.error('Redis FLUSH PATTERN error:', error);
      return false;
    }
  }

  // Hash methods for complex objects
  async hGet(key: string, field: string): Promise<string | undefined> {
    if (!this.isConnected) return undefined;

    try {
      const fullKey = `${config.redis.keyPrefix}${key}`;
      return (await this.client.hGet(fullKey, field)) || undefined;
    } catch (error) {
      console.error('Redis HGET error:', error);
      return undefined;
    }
  }

  async hSet(key: string, field: string, value: string): Promise<boolean> {
    if (!this.isConnected) return false;

    try {
      const fullKey = `${config.redis.keyPrefix}${key}`;
      await this.client.hSet(fullKey, field, value);
      await this.client.expire(fullKey, config.redis.ttl);
      return true;
    } catch (error) {
      console.error('Redis HSET error:', error);
      return false;
    }
  }

  async hGetAll(key: string): Promise<Record<string, string> | null> {
    if (!this.isConnected) return null;

    try {
      const fullKey = `${config.redis.keyPrefix}${key}`;
      return await this.client.hGetAll(fullKey);
    } catch (error) {
      console.error('Redis HGETALL error:', error);
      return null;
    }
  }
}

export const redisManager = new RedisManager();
