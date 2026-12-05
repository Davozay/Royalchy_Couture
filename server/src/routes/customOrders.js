import { Router } from 'express';
import CustomOrder from '../models/CustomOrder.js';
import { protect, admin } from '../middleware/auth.js';

const router = Router();

router.post('/', protect, async (req, res) => {
  try {
    const { style, fabric, fabricProvidedBy, occasion, neededBy, inspirationUrl, notes, measurements } = req.body;
    if (!style) return res.status(400).json({ message: 'Please describe the style you want.' });
    const bespoke = await CustomOrder.create({
      user: req.user._id,
      style,
      fabric,
      fabricProvidedBy,
      occasion,
      neededBy,
      inspirationUrl,
      notes,
      measurements: measurements || req.user.measurements,
    });
    // Save measurements to profile for next time
    if (measurements) {
      req.user.measurements = { ...req.user.measurements.toObject(), ...measurements };
      await req.user.save();
    }
    res.status(201).json({ bespoke });
  } catch {
    res.status(500).json({ message: 'Could not send your request. Please try again.' });
  }
});

router.get('/mine', protect, async (req, res) => {
  const bespoke = await CustomOrder.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ bespoke });
});

router.get('/', protect, admin, async (req, res) => {
  const bespoke = await CustomOrder.find().populate('user', 'name email phone').sort({ createdAt: -1 });
  res.json({ bespoke });
});

router.patch('/:id/attended', protect, admin, async (req, res) => {
  try {
    const bespoke = await CustomOrder.findById(req.params.id);
    if (!bespoke) return res.status(404).json({ message: 'Request not found.' });
    bespoke.attended = req.body.attended !== undefined ? !!req.body.attended : !bespoke.attended;
    bespoke.attendedAt = bespoke.attended ? new Date() : undefined;
    await bespoke.save();
    res.json({ bespoke });
  } catch {
    res.status(500).json({ message: 'Could not update this request.' });
  }
});

router.patch('/:id', protect, admin, async (req, res) => {
  const bespoke = await CustomOrder.findById(req.params.id);
  if (!bespoke) return res.status(404).json({ message: 'Request not found.' });
  const { quotedPrice, status } = req.body;
  if (quotedPrice !== undefined) bespoke.quotedPrice = quotedPrice;
  if (status) bespoke.status = status;
  if (quotedPrice > 0 && bespoke.status === 'requested') bespoke.status = 'quoted';
  await bespoke.save();
  res.json({ bespoke });
});

export default router;
