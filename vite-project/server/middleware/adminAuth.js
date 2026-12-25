import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { isDBConnected } from '../config/db.js';
import { getJwtSecret } from '../config/jwt.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function verifyCsrfForCookieMutation(req) {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return true;
  }

  // Allow explicit non-simple custom header from same-origin SPA fetch/axios
  const requestedWith = req.get('x-requested-with');
  if (requestedWith === 'XMLHttpRequest' || requestedWith === 'fetch') {
    return true;
  }

  // Otherwise verify Origin matches forwarded host or Host
  const origin = req.get('origin');
  if (!origin) {
    return false;
  }

  try {
    const originHost = new URL(origin).host;
    const expectedHost = (req.get('x-forwarded-host') || req.get('host') || '').split(',')[0].trim();
    return Boolean(expectedHost && originHost === expectedHost);
  } catch {
    return false;
  }
}

export async function protectAdmin(req, res, next) {
  try {
    if (!verifyCsrfForCookieMutation(req)) {
      return res.status(403).json({
        message: 'Cross-site request blocked',
      });
    }

    const token = req.cookies?.adminToken;

    if (!token || typeof token !== 'string') {
      return res.status(401).json({
        message: 'Admin authentication required',
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());

    if (!decoded || decoded.role !== 'admin') {
      return res.status(403).json({
        message: 'Admin access denied',
      });
    }

    if (!isDBConnected() || decoded.adminId === 'env-admin') {
      req.admin = {
        _id: decoded.adminId,
        name: decoded.name || 'Admin',
        email: decoded.email || process.env.ADMIN_EMAIL || '',
        role: decoded.role,
      };
      return next();
    }

    const admin = await Admin.findById(decoded.adminId);

    if (!admin || admin.role !== 'admin') {
      return res.status(403).json({
        message: 'Admin access denied',
      });
    }

    req.admin = admin;
    next();
  } catch {
    return res.status(401).json({
      message: 'Invalid or expired session',
    });
  }
}