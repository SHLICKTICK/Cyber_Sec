import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { isDBConnected } from '../config/db.js';
import {
  getJwtSecret,
  getAdminCookieOptions,
  getClearAdminCookieOptions,
} from '../config/jwt.js';

// In-memory claimed admin hash used only when DB is offline and env vars are unset
let claimedFallbackAdmin = null;

function isEnvAdminConfigured() {
  return Boolean(
    process.env.ADMIN_EMAIL &&
    process.env.ADMIN_EMAIL.trim() &&
    process.env.ADMIN_PASSWORD
  );
}

function timingSafeStringEqual(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a)).digest();
  const hashB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function issueAdminSessionCookie(req, res, admin) {
  const token = jwt.sign(
    {
      adminId: String(admin._id),
      role: admin.role || 'admin',
      email: admin.email,
      name: admin.name,
    },
    getJwtSecret(),
    { expiresIn: '2h' }
  );

  res.cookie('adminToken', token, getAdminCookieOptions(req));
}

export async function getAdminStatus(req, res) {
  try {
    if (isEnvAdminConfigured()) {
      return res.json({ setupRequired: false });
    }

    if (isDBConnected()) {
      const count = await Admin.countDocuments();
      return res.json({ setupRequired: count === 0 });
    }

    return res.json({ setupRequired: !claimedFallbackAdmin });
  } catch (error) {
    console.error('Admin status error:', error);
    return res.status(500).json({ message: 'Unable to check admin status' });
  }
}

export async function setupAdmin(req, res) {
  try {
    if (isEnvAdminConfigured()) {
      return res.status(403).json({
        message: 'Admin setup is disabled when environment credentials are configured',
      });
    }

    const { name, email, password } = req.body || {};

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string'
    ) {
      return res.status(400).json({
        message: 'Name, email, and password are required',
      });
    }

    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedName || !/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      return res.status(400).json({
        message: 'Please provide a valid name and email address',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters long',
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    if (isDBConnected()) {
      const existingCount = await Admin.countDocuments();
      if (existingCount > 0) {
        return res.status(403).json({
          message: 'Admin account has already been claimed',
        });
      }

      const admin = await Admin.create({
        name: trimmedName,
        email: normalizedEmail,
        password: passwordHash,
        role: 'admin',
      });

      issueAdminSessionCookie(req, res, admin);

      return res.status(201).json({
        message: 'Admin account created',
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
        },
      });
    }

    if (claimedFallbackAdmin) {
      return res.status(403).json({
        message: 'Admin account has already been claimed',
      });
    }

    claimedFallbackAdmin = {
      _id: 'claimed-admin',
      name: trimmedName,
      email: normalizedEmail,
      passwordHash,
      role: 'admin',
    };

    issueAdminSessionCookie(req, res, claimedFallbackAdmin);

    return res.status(201).json({
      message: 'Admin account created',
      admin: {
        id: claimedFallbackAdmin._id,
        name: claimedFallbackAdmin.name,
        email: claimedFallbackAdmin.email,
      },
    });
  } catch (error) {
    console.error('Admin setup error:', error);
    return res.status(500).json({ message: 'Unable to set up admin account' });
  }
}

export async function loginAdmin(req, res) {
  try {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({
        message: 'Email and password are required',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    let admin = null;

    // Configured env credentials always take precedence
    if (isEnvAdminConfigured()) {
      const envEmail = process.env.ADMIN_EMAIL.trim().toLowerCase();
      const envPassword = process.env.ADMIN_PASSWORD;

      const emailMatches = timingSafeStringEqual(normalizedEmail, envEmail);
      const passwordMatches = timingSafeStringEqual(password, envPassword);

      if (!emailMatches || !passwordMatches) {
        return res.status(401).json({
          message: 'Invalid email or password',
        });
      }

      admin = {
        _id: 'env-admin',
        name: 'Admin',
        email: envEmail,
        role: 'admin',
      };
    } else if (isDBConnected()) {
      const dbAdmin = await Admin.findOne({ email: normalizedEmail }).select('+password');

      if (!dbAdmin) {
        return res.status(401).json({
          message: 'Invalid email or password',
        });
      }

      const passwordMatches = await bcrypt.compare(password, dbAdmin.password);
      if (!passwordMatches) {
        return res.status(401).json({
          message: 'Invalid email or password',
        });
      }

      admin = dbAdmin;
    } else {
      if (!claimedFallbackAdmin || normalizedEmail !== claimedFallbackAdmin.email) {
        return res.status(401).json({
          message: 'Invalid email or password',
        });
      }

      const passwordMatches = await bcrypt.compare(password, claimedFallbackAdmin.passwordHash);
      if (!passwordMatches) {
        return res.status(401).json({
          message: 'Invalid email or password',
        });
      }

      admin = claimedFallbackAdmin;
    }

    issueAdminSessionCookie(req, res, admin);

    return res.json({
      message: 'Login successful',
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    console.error('Admin login error:', error);
    return res.status(500).json({
      message: 'Unable to log in',
    });
  }
}

export function logoutAdmin(req, res) {
  res.clearCookie('adminToken', getClearAdminCookieOptions(req));
  return res.json({ message: 'Logged out successfully' });
}

export function getAdminSession(req, res) {
  return res.json({
    authenticated: true,
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
    },
  });
}
