import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { connectDB, dbState } from './config/db.js';
import { paystackEnabled } from './utils/paystack.js';
import { ensureSeeded } from './bootstrap.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import paymentRoutes from './routes/payments.js';
import customOrderRoutes from './routes/customOrders.js';
import adminRoutes from './routes/admin.js';
import promoRoutes from './routes/promos.js';
import fxRoutes from './routes/fx.js';

dotenv.config();

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL?.split(',') || '*', credentials: true }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, ...dbState(), paystack: paystackEnabled() ? 'live' : 'demo' });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/bespoke', customOrderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/promos', promoRoutes);
app.use('/api/fx', fxRoutes);

// Serve the boutique storefront when the client has been built (local single-origin mode)
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(__dirname, '../../client/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(dist, 'index.html'));
  });
}

app.use('/api', (req, res) => res.status(404).json({ message: 'Route not found.' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Something went wrong in the atelier.' });
});

const PORT = process.env.PORT || 5000;

async function boot() {
  await connectDB();
  await ensureSeeded();
  app.listen(PORT, () => console.log(`Royalchy API on http://localhost:${PORT}`));
}

boot().catch((err) => {
  console.error('Failed to start:', err);
  process.exit(1);
});
