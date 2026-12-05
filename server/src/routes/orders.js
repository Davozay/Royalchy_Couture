import { Router } from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { protect, admin } from '../middleware/auth.js';

const router = Router();

function deliveryFeeFor(state = '') {
  const s = state.toLowerCase();
  if (s.includes('lagos')) return 2500;
  if (!s) return 0;
  return 4500; // nationwide
}

router.post('/', protect, async (req, res) => {
  try {
    const { items, delivery } = req.body;
    if (!items?.length) return res.status(400).json({ message: 'Your bag is empty.' });

    const detailed = [];
    for (const { productId, size, qty } of items) {
      const product = await Product.findById(productId);
      if (!product || !product.active) {
        return res.status(400).json({ message: 'One of your pieces is no longer available.' });
      }
      if (product.stock < qty) {
        return res.status(400).json({ message: `${product.name} only has ${product.stock} left.` });
      }
      detailed.push({
        product: product._id,
        name: product.name,
        image: product.images[0] || '',
        price: product.price,
        size: size || product.sizes[0],
        qty,
      });
    }

    const subtotal = detailed.reduce((sum, i) => sum + i.price * i.qty, 0);
    const deliveryFee = deliveryFeeFor(delivery?.state);
    const order = await Order.create({
      user: req.user._id,
      items: detailed,
      delivery,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      timeline: [{ label: 'Order placed' }],
    });
    res.status(201).json({ order });
  } catch {
    res.status(500).json({ message: 'Could not place your order. Please try again.' });
  }
});

router.get('/mine', protect, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ orders });
});

router.get('/:id', protect, async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone');
  if (!order) return res.status(404).json({ message: 'Order not found.' });
  if (req.user.role !== 'admin' && String(order.user._id) !== String(req.user._id)) {
    return res.status(403).json({ message: 'Not your order.' });
  }
  res.json({ order });
});

router.get('/', protect, admin, async (req, res) => {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
  res.json({ orders });
});

router.patch('/:id/attended', protect, admin, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    order.attended = req.body.attended !== undefined ? !!req.body.attended : !order.attended;
    order.attendedAt = order.attended ? new Date() : undefined;
    await order.save();
    res.json({ order });
  } catch {
    res.status(500).json({ message: 'Could not update this order.' });
  }
});

router.patch('/:id/status', protect, admin, async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found.' });
  const labels = {
    paid: 'Payment confirmed',
    tailoring: 'In the atelier — being tailored',
    ready: 'Ready for dispatch',
    shipped: 'Shipped — on its way to you',
    delivered: 'Delivered — enjoy your piece',
    cancelled: 'Order cancelled',
  };
  order.status = req.body.status;
  if (labels[req.body.status]) order.pushTimeline(labels[req.body.status]);
  await order.save();
  res.json({ order });
});

export default router;
