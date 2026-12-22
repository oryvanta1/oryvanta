import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/authRoutes.js';
import marketplaceRoutes from './routes/marketplaceRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import { apiLimiter } from './middleware/rateLimiters.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';

const app = express();

// Security headers & CORS
app.use(helmet());
app.use(
  cors({
    origin: [...new Set([
      process.env.CLIENT_URL || 'http://localhost:5173',
      'https://oryvanta.store',
    ])],
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use('/api', apiLimiter);

// Send visitors who open the API root to the storefront.
app.get('/', (_req, res) => {
  res.redirect(302, process.env.CLIENT_URL || 'http://localhost:5173');
});

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'ORYVANTA Marketplace API',
    timestamp: new Date().toISOString(),
  });
});

// Core API routes
app.use('/api/auth', authRoutes);
app.use('/api/marketplace', marketplaceRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

export default app;
