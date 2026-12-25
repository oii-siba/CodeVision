import { handleAnalyzeTrace } from '../server/core.js';
export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  return handleAnalyzeTrace(req, res);
}
