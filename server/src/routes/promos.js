import { Router } from 'express';
import Promo from '../models/Promo.js';
import { protect, admin } from '../middleware/auth.js';
import { discountFor, describePromo } from '../utils/promos.js';

const router = Router();

function publicJSON(promo) {
  return {
    _id: promo._id,
    title: promo.title,
    message: promo.message,
    badge: promo.badge || describePromo(promo),
    code: promo.code,
    link: promo.link || '/shop',
    discountType: promo.discountType,
  };
}

// Live promos for the shopfront modal. Public.
router.get('/live', async (req, res) => {
  try {
    const promos = await Promo.find({ active: true }).sort({ createdAt: -1 });
    res.json({ promos: promos.filter((p) => p.isLive()).map(publicJSON) });
  } catch {
    res.status(500).json({ message: 'Could not load promotions.' });
  }
});

// Validate a code at checkout. Public — codes are meant to be shared.
router.post('/validate', async (req, res) => {
  try {
    const code = String(req.body.code || '').toUpperCase().trim();
    const subtotal = Math.max(0, Number(req.body.subtotal) || 0);
    if (!code) return res.status(400).json({ message: 'Enter a promo code.' });
    const promo = await Promo.findOne({ code });
    if (!promo || !promo.isLive() || promo.discountType === 'none' || !promo.code) {
      return res.status(404).json({ message: 'This code is not valid.' });
    }
    if (subtotal < (promo.minSubtotal || 0)) {
      return res.status(400).json({
        message: `This code needs a minimum order of ₦${Number(promo.minSubtotal).toLocaleString()}.`,
      });
    }
    res.json({ promo: { ...publicJSON(promo), label: describePromo(promo) }, ...discountFor(promo, subtotal) });
  } catch {
    res.status(500).json({ message: 'Could not validate this code.' });
  }
});

// Admin CRUD
router.get('/admin/all', protect, admin, async (req, res) => {
  const promos = await Promo.find().sort({ createdAt: -1 });
  res.json({ promos });
});

router.post('/', protect, admin, async (req, res) => {
  try {
    const promo = await Promo.create(req.body);
    res.status(201).json({ promo });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'That code is already in use.' });
    }
    res.status(400).json({ message: 'Could not create this promotion.' });
  }
});

router.put('/:id', protect, admin, async (req, res) => {
  try {
    const promo = await Promo.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!promo) return res.status(404).json({ message: 'Promotion not found.' });
    res.json({ promo });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'That code is already in use.' });
    }
    res.status(400).json({ message: 'Could not update this promotion.' });
  }
});

router.delete('/:id', protect, admin, async (req, res) => {
  await Promo.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;
