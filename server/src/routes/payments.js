import { Router } from 'express';
import Order from '../models/Order.js';
import CustomOrder from '../models/CustomOrder.js';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';
import { paystackEnabled, initializePayment, verifyPayment } from '../utils/paystack.js';

const router = Router();

function docFor(kind, id) {
  return kind === 'bespoke' ? CustomOrder.findById(id) : Order.findById(id);
}

function amountFor(kind, doc) {
  return kind === 'bespoke' ? doc.quotedPrice : doc.total;
}

// Start a Paystack checkout for an order or a quoted bespoke request
router.post('/initialize', protect, async (req, res) => {
  try {
    const { kind = 'order', id } = req.body;
    const doc = await docFor(kind, id);
    if (!doc) return res.status(404).json({ message: 'Order not found.' });
    if (String(doc.user) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not your order.' });
    }
    const amount = amountFor(kind, doc);
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'This order has no amount to charge yet.' });
    }
    const reference = `RC-${kind === 'bespoke' ? 'B' : 'O'}-${doc._id}-${Date.now()}`;

    if (!paystackEnabled()) {
      // Demo mode: no keys configured — return a local callback URL
      const shopUrl = (process.env.CLIENT_URL || 'http://localhost:5000').split(',')[0];
      const url = `${shopUrl}/payment/callback?reference=${reference}&demo=1&kind=${kind}&id=${doc._id}`;
      return res.json({ demo: true, authorization_url: url, reference });
    }

    const data = await initializePayment({
      email: req.user.email,
      amountNaira: amount,
      reference,
      metadata: { kind, id: String(doc._id), user: String(req.user._id) },
    });
    res.json({ demo: false, authorization_url: data.authorization_url, reference: data.reference });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Could not start payment.' });
  }
});

// Verify after Paystack redirects back
router.post('/verify', protect, async (req, res) => {
  try {
    const { reference, kind = 'order', id, demo } = req.body;
    const doc = await docFor(kind, id);
    if (!doc) return res.status(404).json({ message: 'Order not found.' });
    if (String(doc.user) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not your order.' });
    }

    if (demo && !paystackEnabled()) {
      await markPaid(kind, doc, reference, 'demo');
      return res.json({ ok: true, demo: true, kind, id: doc._id });
    }

    const data = await verifyPayment(reference);
    if (data.status !== 'success') {
      return res.status(400).json({ message: 'Payment was not successful.' });
    }
    await markPaid(kind, doc, data.reference, data.channel);
    res.json({ ok: true, kind, id: doc._id });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Could not verify payment.' });
  }
});

async function markPaid(kind, doc, reference, channel) {
  doc.paymentRef = reference;
  doc.paymentChannel = channel;
  doc.paidAt = new Date();
  if (kind === 'bespoke') {
    doc.status = 'paid';
  } else {
    doc.status = 'paid';
    doc.pushTimeline('Payment confirmed');
    for (const item of doc.items) {
      if (item.product) {
        await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.qty } });
      }
    }
  }
  await doc.save();
}

export default router;
