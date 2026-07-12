import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { connectDatabase } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import protectedRoutes from './routes/protectedRoutes.js';

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is not configured. Add it to your .env file.');
}

const app = express();
const port = Number(process.env.PORT) || 3000;
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') || '*' }));
app.use(express.json({ limit: '10kb' }));
app.get('/api/health', (req, res) => res.status(200).json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api', protectedRoutes);

async function startServer() {
  await connectDatabase();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => res.sendFile(path.join(distPath, 'index.html')));
  }

  app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));
  app.use((error, req, res, next) => {
    console.error(error);
    if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
    if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' });
    return res.status(500).json({ message: 'An unexpected server error occurred.' });
  });

  app.listen(port, () => console.log(`TransitOps is running on port ${port}`));
}

startServer().catch((error) => {
  console.error('Failed to start TransitOps:', error.message);
  process.exit(1);
});
