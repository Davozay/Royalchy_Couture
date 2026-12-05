import { Router } from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { protect, admin } from '../middleware/auth.js';

const router = Router();

// Express 4 does not catch rejected promises from async handlers —
// without this, a DB error leaves the request hanging instead of hitting
// the error middleware.
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Public catalogue with search / filter / sort
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { q, category, sort, featured, limit = 60 } = req.query;
    const filter = { active: true };
    if (category && category !== 'All') filter.category = category;
    if (featured === 'true') filter.featured = true;
    if (q) filter.name = { $regex: q, $options: 'i' };

    let query = Product.find(filter);
    if (sort === 'price-asc') query = query.sort({ price: 1 });
    else if (sort === 'price-desc') query = query.sort({ price: -1 });
    else query = query.sort({ createdAt: -1 });

    const products = await query.limit(Math.min(Number(limit) || 60, 100));
    res.json({ products });
  })
);

// Admin (must stay above /:id so "admin" is never treated as an id)
router.get(
  '/admin/all',
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json({ products });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Piece not found.' });
    }
    const product = await Product.findById(req.params.id);
    if (!product || !product.active) return res.status(404).json({ message: 'Piece not found.' });
    res.json({ product });
  })
);

router.post(
  '/',
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const product = await Product.create(req.body);
    res.status(201).json({ product });
  })
);

router.put(
  '/:id',
  protect,
  admin,
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Piece not found.' });
    }
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) return res.status(404).json({ message: 'Piece not found.' });
    res.json({ product });
  })
);

router.delete(
  '/:id',
  protect,
  admin,
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Piece not found.' });
    }
    await Product.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  })
);

export default router;
