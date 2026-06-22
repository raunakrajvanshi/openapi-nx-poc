import express from 'express';
import cors from 'cors';
import authRouter from './routes/auth.js';

const app = express();
const PORT = process.env.PORT ?? 3001;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? 'http://localhost:4200';

app.use(cors({ origin: ALLOWED_ORIGIN }));
app.use(express.json());

// Health check — standard microservice readiness probe
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'auth-service', timestamp: new Date().toISOString() });
});

app.use('/auth', authRouter);

const server = app.listen(PORT, () => {
  console.log(`[auth-service] running at http://localhost:${PORT}`);
  console.log(`[auth-service] health: http://localhost:${PORT}/health`);
});

server.on('error', (err) => {
  console.error('[auth-service] startup error:', err);
  process.exit(1);
});

process.on('SIGTERM', () => {
  console.log('[auth-service] SIGTERM received — shutting down gracefully');
  server.close(() => process.exit(0));
});
