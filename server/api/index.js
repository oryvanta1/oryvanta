import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';

let connectionPromise;
export default async function handler(req, res) {
  try {
    const url = new URL(req.url, 'http://localhost');
    const route = url.searchParams.get('route') || req.query?.route;
    if (route) {
      if (typeof route !== 'string' || !/^[a-zA-Z0-9/_-]+$/.test(route)) {
        return res.status(400).json({ message: 'Invalid API route.' });
      }
      url.searchParams.delete('route');
      req.url = '/api/' + route + (url.search ? url.search : '');
    }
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
