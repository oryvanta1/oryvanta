import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';

let connectionPromise;

export default async function handler(req, res) {
  try {
    if (!connectionPromise) {
      connectionPromise = connectDB().catch(error => {
        connectionPromise = undefined;
        throw error;
      });
    }
    await connectionPromise;
    return app(req, res);
  } catch {
    return res.status(503).json({ message: 'Database unavailable. Please try again later.' });
  }
}
