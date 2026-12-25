import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { fileURLToPath } from 'url';
import adminAuthRoutes from './routes/adminAuthRoutes.js';
import connectDB, { isDBConnected } from './config/db.js';
import menuRoutes from './routes/menuRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import subscriberRoutes from './routes/subscriberRoutes.js';
import cateringRoutes from './routes/cateringRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, './.env') });

connectDB();

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  next();
});

const allowedOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors((req, callback) => {
  const origin = req.get('origin');
  if (!origin) {
    return callback(null, { origin: false, credentials: true });
  }

  let originHost = '';
  try {
    originHost = new URL(origin).host;
  } catch {
    return callback(null, { origin: false });
  }

  const forwardedHost = (req.get('x-forwarded-host') || req.get('host') || '').split(',')[0].trim();
  const isSameHost = Boolean(forwardedHost && originHost === forwardedHost);
  const isAllowedOrigin = allowedOrigins.includes(origin);

  if (isSameHost || isAllowedOrigin) {
    return callback(null, { origin: true, credentials: true });
  }

  return callback(null, { origin: false });
}));
app.use(cookieParser());
app.use(express.json({ limit: '100kb' }));

app.use((err, req, res, next) => {
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request payload too large' });
  }
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON request body' });
  }
  return next(err);
});

// API Routes
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/subscribers', subscriberRoutes);
app.use('/api/catering', cateringRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminAuthRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: isDBConnected() ? 'connected' : 'fallback',
    uptime: Math.floor(process.uptime()),
  });
});

// Graceful Mongoose offline fallback middleware
app.use((err, req, res, next) => {
  if (
    err.name === 'MongooseError' ||
    err.name === 'MongoNetworkError' ||
    (err.message && err.message.includes('buffering timed out'))
  ) {
    console.warn('[AI Studio] Database offline — returning mock empty response');
    if (req.method === 'GET') {
      return res.json(req.path.endsWith('s') || req.path.endsWith('s/') ? [] : {});
    }
    return res.status(503).json({ error: 'Service temporarily unavailable (database offline)' });
  }
  next(err);
});

// Serve static assets referenced as /src/assets/* and built Vite frontend
const frontendRoot = path.resolve(__dirname, '..');
const assetsPath = path.resolve(__dirname, '../src/assets');
const distPath = path.resolve(__dirname, '../dist');
const distIndexPath = path.join(distPath, 'index.html');

let buildPromise = null;
const ensureFrontendBuilt = () => {
  if (fs.existsSync(distIndexPath)) {
    return Promise.resolve();
  }
  if (!buildPromise) {
    buildPromise = new Promise((resolve, reject) => {
      exec('npm run build', { cwd: frontendRoot }, (error, stdout, stderr) => {
        buildPromise = null;
        if (error) {
          console.error('Frontend build failed:', stderr || error.message);
          reject(error);
        } else {
          resolve();
        }
      });
    });
  }
  return buildPromise;
};

// Trigger background build only if dist doesn't exist yet
if (!fs.existsSync(distIndexPath)) {
  ensureFrontendBuilt().catch(() => {});
}

app.use(
  '/src/assets',
  express.static(assetsPath, {
    maxAge: '7d',
    etag: true,
  })
);
app.use(
  '/assets',
  express.static(path.join(distPath, 'assets'), {
    maxAge: '365d',
    immutable: true,
  })
);
app.use(
  express.static(distPath, {
    maxAge: '1h',
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('index.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    },
  })
);

// SPA fallback for client-side routes (Express 5 safe)
app.use(async (req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api')) {
    try {
      await ensureFrontendBuilt();
      res.setHeader('Cache-Control', 'no-cache');
      return res.sendFile(distIndexPath);
    } catch {
      return res.status(500).send('Frontend build failed');
    }
  }
  next();
});

const PORT = 3000;

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});

const shutdown = () => {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 500);
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
