import { handleHealth } from '../server/core.js';
export default function handler(req, res) {
  return handleHealth(req, res);
}
