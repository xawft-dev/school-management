import { getRedisEnv } from '../env';

export interface CacheProvider {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds: number): Promise<void>;
  delete(key: string): Promise<void>;
}

export class MemoryCacheProvider implements CacheProvider {
  private readonly values = new Map<
    string,
    { value: unknown; expiresAt: number }
  >();

  async get<T>(key: string): Promise<T | null> {
    const entry = this.values.get(key);

    if (!entry) return null;

    if (entry.expiresAt <= Date.now()) {
      this.values.delete(key);
      return null;
    }

    return entry.value as T;
  }

  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    if (ttlSeconds <= 0) {
      this.values.delete(key);
      return;
    }

    this.values.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  async delete(key: string): Promise<void> {
    this.values.delete(key);
  }
}

export class RedisCacheProvider implements CacheProvider {
  constructor(
    private readonly redis: {
      get(key: string): Promise<string | null>;
      set(key: string, value: string, mode: 'EX', ttl: number): Promise<unknown>;
      del(key: string): Promise<unknown>;
    },
  ) {}

  async get<T>(key: string): Promise<T | null> {
    const raw = await this.redis.get(key);

    if (raw === null) return null;

    try {
      return JSON.parse(raw) as T;
    } catch {
      await this.redis.del(key);
      return null;
    }
  }

  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    if (ttlSeconds <= 0) {
      await this.delete(key);
      return;
    }

    await this.redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
  }

  async delete(key: string): Promise<void> {
    await this.redis.del(key);
  }
}

/** Server-only. Redis is optional; memory cache is per process. */
export async function createCacheProvider(): Promise<CacheProvider> {
  const env = getRedisEnv();

  if (!env) {
    return new MemoryCacheProvider();
  }

  const { default: Redis } = await import('ioredis');

  const redis = new Redis(env.url, {
    maxRetriesPerRequest: 2,
    lazyConnect: true,
  });

  await redis.connect();

  return new RedisCacheProvider(redis);
}
