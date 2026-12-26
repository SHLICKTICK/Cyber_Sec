import express from 'express';
import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'FieldSec',
    uptime: Math.floor(process.uptime()),
  });
});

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

if (!fs.existsSync(distIndexPath)) {
  ensureFrontendBuilt().catch(() => {});
}

app.use('/src/assets', express.static(assetsPath, { maxAge: '7d', etag: true }));
app.use(
  '/assets',
  express.static(path.join(distPath, 'assets'), { maxAge: '365d', immutable: true })
);
app.use(
  express.static(distPath, {
    maxAge: '1h',
    setHeaders: (res, filePath) => {
      if (
        filePath.endsWith('index.html') ||
        filePath.endsWith('sw.js') ||
        filePath.endsWith('registerSW.js') ||
        filePath.endsWith('manifest.webmanifest')
      ) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    },
  })
);

// SPA fallback for client-side navigation (Express 5 safe)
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

const PORT = Number(process.env.PORT) || 3000;
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`FieldSec server running on http://localhost:${PORT}`);
});

const shutdown = () => {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 500);
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
