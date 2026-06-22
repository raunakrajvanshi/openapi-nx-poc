import express from 'express';
import cors from 'cors';
import notesRouter from './routes/notes.js';

const app = express();
const PORT = process.env.PORT ?? 3003;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? 'http://localhost:4200';

app.use(cors({ origin: ALLOWED_ORIGIN }));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'notes-service', timestamp: new Date().toISOString() });
});

app.use('/notes', notesRouter);

const server = app.listen(PORT, () => {
  console.log(`[notes-service] running at http://localhost:${PORT}`);
  console.log(`[notes-service] health: http://localhost:${PORT}/health`);
});

server.on('error', (err) => {
  console.error('[notes-service] startup error:', err);
  process.exit(1);
});

process.on('SIGTERM', () => {
  console.log('[notes-service] SIGTERM received — shutting down gracefully');
  server.close(() => process.exit(0));
});
