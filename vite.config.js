import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  handleHealth,
  handleVoices,
  handleAnalyzeTrace,
  handleTts,
} from './server/core.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 300_000) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

function enhanceRes(res) {
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (obj) => {
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
    }
    res.end(JSON.stringify(obj));
    return res;
  };
  res.send = (data) => {
    res.end(data);
    return res;
  };
  return res;
}

/**
 * Serves /api/* directly inside Vite's dev server using server/core.js.
 * Eliminates ECONNREFUSED on port 3001 during local development.
 */
function codevisionApiPlugin() {
  return {
    name: 'codevision-api-middleware',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const urlPath = (req.url || '').split('?')[0];
        if (!urlPath.startsWith('/api/')) return next();

        enhanceRes(res);

        try {
          if (urlPath === '/api/health' && req.method === 'GET') {
            return await handleHealth(req, res);
          }
          if (urlPath === '/api/voices' && req.method === 'GET') {
            return await handleVoices(req, res);
          }
          if (urlPath === '/api/analyze-trace' && req.method === 'POST') {
            req.body = await readJsonBody(req);
            return await handleAnalyzeTrace(req, res);
          }
          if (urlPath === '/api/tts' && req.method === 'POST') {
            req.body = await readJsonBody(req);
            return await handleTts(req, res);
          }
          return res.status(404).json({ code: 'NOT_FOUND', error: `Unknown API route: ${urlPath}` });
        } catch (err) {
          return res.status(400).json({ code: 'INVALID_REQUEST', error: err.message });
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), codevisionApiPlugin()],
});
