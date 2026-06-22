import express from 'express';
import cors from 'cors';
import itemsRouter from './routes/items.js';

const app = express();
const PORT = process.env.PORT ?? 3002;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? 'http://localhost:4200';

app.use(cors({ origin: ALLOWED_ORIGIN }));
app.use(express.json());

// Health check — standard microservice readiness probe
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'items-service', timestamp: new Date().toISOString() });
});

app.use('/items', itemsRouter);

const server = app.listen(PORT, () => {
  console.log(`[items-service] running at http://localhost:${PORT}`);
  console.log(`[items-service] health: http://localhost:${PORT}/health`);
});

server.on('error', (err) => {
  console.error('[items-service] startup error:', err);
  process.exit(1);
});

process.on('SIGTERM', () => {
  console.log('[items-service] SIGTERM received — shutting down gracefully');
  server.close(() => process.exit(0));
});
