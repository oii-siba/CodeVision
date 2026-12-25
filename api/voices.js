import { handleVoices } from '../server/core.js';
export default function handler(req, res) {
  return handleVoices(req, res);
}
