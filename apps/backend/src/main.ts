/**
 * API Gateway
 *
 * Acts as a single entry point for the frontend in local dev and simple deployments.
 * Proxies requests to the appropriate microservice:
 *
 *   /auth/*   → auth-service  (http://localhost:3001)
 *   /items/*  → items-service (http://localhost:3002)
 *
 * In production you would replace this with nginx, AWS ALB, or an API Gateway
 * service (Kong, Traefik, etc.). This Node.js gateway exists purely for the
 * local dev convenience of having one port (3000) to configure in the frontend.
 *
 * Start microservices BEFORE starting the gateway:
 *   nx run auth-service:serve    → :3001
 *   nx run items-service:serve   → :3002
 *   nx run backend:serve         → :3000 (this file)
 */
import express from 'express';
import cors from 'cors';
import { createProxyMiddleware } from 'http-proxy-middleware';

const app = express();
const PORT = process.env.PORT ?? 3000;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? 'http://localhost:4200';
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL ?? 'http://localhost:3001';
const ITEMS_SERVICE_URL = process.env.ITEMS_SERVICE_URL ?? 'http://localhost:3002';

app.use(cors({ origin: ALLOWED_ORIGIN }));

// Health check for the gateway itself
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'api-gateway',
    upstreams: {
      authService: AUTH_SERVICE_URL,
      itemsService: ITEMS_SERVICE_URL,
    },
    timestamp: new Date().toISOString(),
  });
});

// Route /auth/* → auth-service
app.use(
  '/auth',
  createProxyMiddleware({
    target: AUTH_SERVICE_URL,
    changeOrigin: true,
    on: {
      error: (err, _req, res) => {
        console.error('[gateway] auth-service proxy error:', err.message);
        (res as express.Response).status(502).json({ message: 'Auth service unavailable' });
      },
    },
  }),
);

// Route /items/* → items-service
app.use(
  '/items',
  createProxyMiddleware({
    target: ITEMS_SERVICE_URL,
    changeOrigin: true,
    on: {
      error: (err, _req, res) => {
        console.error('[gateway] items-service proxy error:', err.message);
        (res as express.Response).status(502).json({ message: 'Items service unavailable' });
      },
    },
  }),
);

const server = app.listen(PORT, () => {
  console.log(`[api-gateway] running at http://localhost:${PORT}`);
  console.log(`[api-gateway] /auth  → ${AUTH_SERVICE_URL}`);
  console.log(`[api-gateway] /items → ${ITEMS_SERVICE_URL}`);
});

server.on('error', (err) => {
  console.error('[api-gateway] startup error:', err);
  process.exit(1);
});

process.on('SIGTERM', () => {
  console.log('[api-gateway] SIGTERM received — shutting down gracefully');
  server.close(() => process.exit(0));
});
