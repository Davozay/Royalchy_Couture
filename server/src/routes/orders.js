import { Router } from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Promo from '../models/Promo.js';
import { protect, admin } from '../middleware/auth.js';
import { toCsv } from '../utils/csv.js';
import { discountFor } from '../utils/promos.js';

const router = Router();

function deliveryFeeFor(state = '') {
  const s = state.toLowerCase();
  if (s.includes('lagos')) return 2500;
  if (!s) return 0;
  return 4500; // nationwide
}

router.post('/', protect, async (req, res) => {
  try {
    const { items, delivery, promoCode } = req.body;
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

    // Promo is re-validated here — never trust the client's math.
    let discount = 0;
    let code = '';
    let deliveryFee = deliveryFeeFor(delivery?.state);
    const rawCode = String(promoCode || '').toUpperCase().trim();
    if (rawCode) {
      const promo = await Promo.findOne({ code: rawCode });
      if (!promo || !promo.isLive() || promo.discountType === 'none' || !promo.code) {
        return res.status(400).json({ message: 'This promo code is no longer valid.' });
      }
      if (subtotal < (promo.minSubtotal || 0)) {
        return res.status(400).json({
          message: `This code needs a minimum order of ₦${Number(promo.minSubtotal).toLocaleString()}.`,
        });
      }
      const deal = discountFor(promo, subtotal);
      discount = deal.discount;
      if (deal.freeDelivery) deliveryFee = 0;
      code = promo.code;
    }

    const order = await Order.create({
      user: req.user._id,
      items: detailed,
      delivery,
      subtotal,
      deliveryFee,
      discount,
      promoCode: code,
      total: subtotal - discount + deliveryFee,
      timeline: [{ label: code ? `Order placed (code ${code})` : 'Order placed' }],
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

router.get('/export', protect, admin, async (req, res) => {
  try {
    const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
    const header = [
      'Order ID', 'Date', 'Client', 'Email', 'Phone', 'Items',
      'Subtotal (NGN)', 'Discount (NGN)', 'Promo code', 'Delivery fee (NGN)',
      'Total (NGN)', 'Status',
      'Attended', 'Payment ref', 'Payment channel', 'Delivery address',
    ];
    const rows = orders.map((o) => [
      String(o._id),
      o.createdAt ? o.createdAt.toISOString() : '',
      o.user?.name || '',
      o.user?.email || '',
      o.delivery?.phone || '',
      o.items.map((i) => `${i.name} · ${i.size} × ${i.qty}`).join('; '),
      o.subtotal,
      o.discount || 0,
      o.promoCode || '',
      o.deliveryFee,
      o.total,
      o.status,
      o.attended ? 'yes' : 'no',
      o.paymentRef || '',
      o.paymentChannel || '',
      [o.delivery?.street, o.delivery?.city, o.delivery?.state].filter(Boolean).join(', '),
    ]);
    const stamp = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="royalchy-orders-${stamp}.csv"`);
    // BOM so Excel opens ₦ and accented names correctly.
    res.send('\uFEFF' + toCsv([header, ...rows]));
  } catch {
    res.status(500).json({ message: 'Could not export order history.' });
  }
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
