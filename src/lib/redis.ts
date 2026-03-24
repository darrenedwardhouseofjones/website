import { createClient } from "redis";

const redisUrl = process.env.REDIS_URL || "redis://:redis_password@localhost:6379";

let redisClient: ReturnType<typeof createClient> | null = null;

export async function getRedisClient() {
  if (!redisClient) {
    redisClient = createClient({
      url: redisUrl,
    });

    await redisClient.connect();
    console.log("Redis client connected");
  }

  return redisClient;
}

export async function closeRedisClient() {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
    console.log("Redis client disconnected");
  }
}

// Cache utility functions
export async function cacheGet<T>(key: string): Promise<T | null> {
  const client = await getRedisClient();
  const data = await client.get(key);

  if (!data) return null;

  try {
    return JSON.parse(data) as T;
  } catch {
    return data as unknown as T;
  }
}

export async function cacheSet(
  key: string,
  value: unknown,
  ttlSeconds: number = 3600
): Promise<void> {
  const client = await getRedisClient();
  const serialized = typeof value === "string" ? value : JSON.stringify(value);

  await client.setEx(key, ttlSeconds, serialized);
}

export async function cacheDelete(key: string): Promise<void> {
  const client = await getRedisClient();
  await client.del(key);
}

export async function cacheDeletePattern(pattern: string): Promise<void> {
  const client = await getRedisClient();
  const keys = await client.keys(pattern);

  if (keys.length > 0) {
    await client.del(keys);
  }
}

// Rate limiting utility
export async function checkRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<{ allowed: boolean; remaining: number; resetIn: number }> {
  const client = await getRedisClient();
  const current = await client.incr(key);

  if (current === 1) {
    await client.expire(key, windowSeconds);
  }

  const ttl = await client.ttl(key);

  return {
    allowed: current <= limit,
    remaining: Math.max(0, limit - current),
    resetIn: ttl > 0 ? ttl : windowSeconds,
  };
}

// Session storage utility
export async function setSession(
  sessionId: string,
  data: Record<string, unknown>,
  ttlSeconds: number = 86400 // 24 hours
): Promise<void> {
  await cacheSet(`session:${sessionId}`, data, ttlSeconds);
}

export async function getSession<T extends Record<string, unknown>>(
  sessionId: string
): Promise<T | null> {
  return cacheGet<T>(`session:${sessionId}`);
}

export async function deleteSession(sessionId: string): Promise<void> {
  await cacheDelete(`session:${sessionId}`);
}
