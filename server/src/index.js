import dotenv from 'dotenv';
import app from './app.js';
import { connectDB } from './config/db.js';
import { ensureSeeded } from './bootstrap.js';

dotenv.config();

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
