import 'dotenv/config';
import cors from 'cors';
import express from 'express';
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
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));
app.use((error, req, res, next) => {
  console.error(error);
  if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
  if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' });
  return res.status(500).json({ message: 'An unexpected server error occurred.' });
});
connectDatabase().then(() => app.listen(port, () => console.log(`TransitOps API listening on port ${port}`))).catch((error) => { console.error('Failed to start TransitOps API:', error.message); process.exit(1); });
