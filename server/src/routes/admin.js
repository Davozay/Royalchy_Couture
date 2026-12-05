import { Router } from 'express';
import Order from '../models/Order.js';
import CustomOrder from '../models/CustomOrder.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { protect, admin } from '../middleware/auth.js';

const router = Router();
router.use(protect, admin);

router.get('/stats', async (req, res) => {
  const [orders, bespoke, products, customers] = await Promise.all([
    Order.find(),
    CustomOrder.find(),
    Product.countDocuments({ active: true }),
    User.countDocuments({ role: 'customer' }),
  ]);
  const revenue = orders
    .filter((o) => !['pending', 'cancelled'].includes(o.status))
    .reduce((sum, o) => sum + o.total, 0);
  const bespokeRevenue = bespoke
    .filter((b) => !['requested', 'quoted', 'cancelled'].includes(b.status))
    .reduce((sum, b) => sum + (b.quotedPrice || 0), 0);

  // Last 7 days revenue
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    const dayTotal = orders
      .filter((o) => o.paidAt && o.paidAt >= d && o.paidAt < next)
      .reduce((sum, o) => sum + o.total, 0);
    days.push({ label: d.toLocaleDateString('en', { weekday: 'short' }), total: dayTotal });
  }

  const byStatus = {};
  for (const o of orders) byStatus[o.status] = (byStatus[o.status] || 0) + 1;

  res.json({
    revenue: revenue + bespokeRevenue,
    shopRevenue: revenue,
    bespokeRevenue,
    orders: orders.length,
    bespokeRequests: bespoke.length,
    products,
    customers,
    pendingOrders: orders.filter((o) => o.status === 'pending' && !o.attended).length,
    inAtelier: orders.filter((o) => ['paid', 'tailoring'].includes(o.status)).length,
    awaitingQuote: bespoke.filter((b) => b.status === 'requested' && !b.attended).length,
    byStatus,
    last7Days: days,
    recentOrders: orders
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 5)
      .map((o) => ({ _id: o._id, total: o.total, status: o.status, attended: o.attended, createdAt: o.createdAt, items: o.items.length })),
  });
});

router.get('/customers', async (req, res) => {
  const customers = await User.find({ role: 'customer' })
    .select('name email phone createdAt')
    .sort({ createdAt: -1 })
    .limit(100);
  res.json({ customers });
});

export default router;
