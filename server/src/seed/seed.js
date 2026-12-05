import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { products } from '../data/products.js';

dotenv.config();

async function seed() {
  await connectDB();
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(products);
    console.log(`Seeded ${products.length} pieces`);
  } else {
    console.log(`Catalogue already has ${count} pieces — skipping`);
  }
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@royalchycouture.com').toLowerCase();
  const admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    await User.create({
      name: process.env.ADMIN_NAME || 'Royalchy Atelier',
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || 'RoyalAdmin123!',
      role: 'admin',
    });
    console.log(`Admin created: ${adminEmail}`);
  } else {
    console.log('Admin already exists');
  }
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
