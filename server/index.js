import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  handleHealth,
  handleVoices,
  handleAnalyzeTrace,
  handleTts,
} from './core.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');

// Always load .env from project root regardless of process.cwd()
dotenv.config({ path: path.join(rootDir, '.env') });

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '250kb' }));

app.get('/api/health', handleHealth);
app.get('/api/voices', handleVoices);
app.post('/api/analyze-trace', handleAnalyzeTrace);
app.post('/api/tts', handleTts);

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(distDir));
  app.use((_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`CodeVision API server listening on http://127.0.0.1:${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[CodeVision:SERVER] Port ${PORT} is already in use.`);
  } else {
    console.error(`[CodeVision:SERVER] Failed to start server: ${err.message}`);
  }
  process.exit(1);
});
