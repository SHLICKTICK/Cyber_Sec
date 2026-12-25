const stores = new Map();

const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;

const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const bucketMap of stores.values()) {
    for (const [key, entry] of bucketMap.entries()) {
      if (entry.resetAt <= now) {
        bucketMap.delete(key);
      }
    }
  }
}, CLEANUP_INTERVAL_MS);

if (typeof cleanupTimer.unref === 'function') {
  cleanupTimer.unref();
}

export function createRateLimiter({
  name = 'default',
  windowMs = 15 * 60 * 1000,
  max = 60,
  message = 'Too many requests. Please wait a moment and try again.',
} = {}) {
  if (!stores.has(name)) {
    stores.set(name, new Map());
  }
  const bucketMap = stores.get(name);

  return (req, res, next) => {
    const clientIp =
      req.ip ||
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0].trim()
        : '') ||
      req.socket?.remoteAddress ||
      'unknown';

    const now = Date.now();
    let entry = bucketMap.get(clientIp);

    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      bucketMap.set(clientIp, entry);
    }

    entry.count += 1;

    const remaining = Math.max(0, max - entry.count);
    const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));

    res.setHeader('RateLimit-Limit', String(max));
    res.setHeader('RateLimit-Remaining', String(remaining));
    res.setHeader('RateLimit-Reset', String(retryAfterSec));

    if (entry.count > max) {
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        success: false,
        message,
        error: message,
      });
    }

    return next();
  };
}
