import Product from './models/Product.js';
import User from './models/User.js';
import { products } from './data/products.js';

// First-boot catalogue seed + admin account. Safe to call on every cold
// start: each step is a no-op once its data exists.
export async function ensureSeeded() {
  if ((await Product.countDocuments()) === 0) {
    await Product.insertMany(products);
    console.log(`Seeded ${products.length} pieces`);
  }
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@royalchycouture.com').toLowerCase();
  if (!(await User.findOne({ email: adminEmail }))) {
    await User.create({
      name: process.env.ADMIN_NAME || 'Royalchy Atelier',
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || 'RoyalAdmin123!',
      role: 'admin',
    });
    console.log(`Admin created: ${adminEmail}`);
  }
}
