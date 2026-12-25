import crypto from 'crypto';

// Ephemeral fallback secret per process when JWT_SECRET is not set in env
const runtimeFallbackSecret = crypto.randomBytes(32).toString('hex');

export function getJwtSecret() {
  return process.env.JWT_SECRET && process.env.JWT_SECRET.trim()
    ? process.env.JWT_SECRET.trim()
    : runtimeFallbackSecret;
}

export function isHttpsRequest(req) {
  const proto = req.get('x-forwarded-proto');
  return Boolean(req.secure || (proto && proto.split(',')[0].trim() === 'https'));
}

export function getAdminCookieOptions(req) {
  const https = isHttpsRequest(req);
  return {
    httpOnly: true,
    secure: https,
    sameSite: https ? 'none' : 'lax',
    ...(https ? { partitioned: true } : {}),
    path: '/',
    maxAge: 2 * 60 * 60 * 1000,
  };
}

export function getClearAdminCookieOptions(req) {
  const https = isHttpsRequest(req);
  return {
    httpOnly: true,
    secure: https,
    sameSite: https ? 'none' : 'lax',
    ...(https ? { partitioned: true } : {}),
    path: '/',
  };
}
