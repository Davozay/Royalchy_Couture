import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutGrid, ShoppingBag, Scissors, Ruler, LogOut, ChevronDown,
  Package, CreditCard, Sparkles, Clock,
} from 'lucide-react';
import api from '../lib/api';
import { shortId } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import ConfirmDialog from '../components/ConfirmDialog';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'orders', label: 'My Orders', icon: ShoppingBag },
  { id: 'bespoke', label: 'Bespoke', icon: Scissors },
  { id: 'measure', label: 'Measurements', icon: Ruler },
];

const MEASURES = [
  ['bust', 'Bust'], ['waist', 'Waist'], ['hips', 'Hips'], ['shoulder', 'Shoulder'],
  ['topLength', 'Top length'], ['skirtLength', 'Skirt length'], ['gownLength', 'Gown length'], ['sleeve', 'Sleeve'],
];

const badge = (s) => `badge b-${s}`;

export default function Dashboard() {
  const { user, logout, updateProfile } = useAuth();
  const { fmt } = useCurrency();
  const [tab, setTab] = useState('overview');
  const [orders, setOrders] = useState([]);
  const [bespoke, setBespoke] = useState([]);
  const [expanded, setExpanded] = useState(null);
  const [paying, setPaying] = useState(null);
  const [measures, setMeasures] = useState(user?.measurements || {});
  const [saving, setSaving] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  useEffect(() => {
    api.get('/orders/mine').then(({ data }) => setOrders(data.orders)).catch(() => {});
    api.get('/bespoke/mine').then(({ data }) => setBespoke(data.bespoke)).catch(() => {});
  }, []);

  useEffect(() => { setMeasures(user?.measurements || {}); }, [user]);

  const payNow = async (kind, id) => {
    setPaying(id);
    try {
      const { data } = await api.post('/payments/initialize', { kind, id });
      window.location.href = data.authorization_url;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not start payment');
      setPaying(null);
    }
  };

  const saveMeasures = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ measurements: measures });
      toast.success('Measurements saved');
    } catch {
      toast.error('Could not save');
    } finally {
      setSaving(false);
    }
  };

  const spent = orders.filter((o) => o.status !== 'cancelled' && o.status !== 'pending')
    .reduce((s, o) => s + o.total, 0);
  const active = orders.filter((o) => !['delivered', 'cancelled'].includes(o.status)).length;

  return (
    <div className="dash">
      <aside className="side">
        <div className="side-profile">
          <span className="avatar">{user?.name?.[0]?.toUpperCase()}</span>
          <div><strong>{user?.name}</strong><span>Valued client</span></div>
        </div>
        <nav>
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
              <t.icon size={17} /> {t.label}
              {t.id === 'orders' && active > 0 && <span className="pill">{active}</span>}
              {t.id === 'bespoke' && bespoke.filter((b) => b.status === 'quoted').length > 0 && (
                <span className="pill">{bespoke.filter((b) => b.status === 'quoted').length}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="side-foot">
          <nav>
            <button onClick={() => setConfirmLogout(true)}><LogOut size={17} /> Log out</button>
          </nav>
        </div>
      </aside>

      <main className="dash-main">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {tab === 'overview' && (
              <>
                <div className="dash-head">
                  <div>
                    <span className="eyebrow">My Royalchy</span>
                    <h1>Good day, <em style={{ color: 'var(--gold-soft)' }}>{user?.name?.split(' ')[0]}</em></h1>
                    <p>Here is everything happening with your wardrobe.</p>
                  </div>
                  <Link to="/shop" className="btn btn-gold btn-sm">Shop new pieces</Link>
                </div>
                <div className="stat-cards">
                  <div className="stat-card">
                    <span className="k"><ShoppingBag size={14} /> Orders</span>
                    <div className="v">{orders.length}</div>
                    <span className="s">{active} in progress</span>
                  </div>
                  <div className="stat-card">
                    <span className="k"><Scissors size={14} /> Bespoke</span>
                    <div className="v">{bespoke.length}</div>
                    <span className="s">{bespoke.filter((b) => b.status === 'quoted').length} awaiting your approval</span>
                  </div>
                  <div className="stat-card">
                    <span className="k"><Sparkles size={14} /> Invested in elegance</span>
                    <div className="v gold">{fmt(spent)}</div>
                    <span className="s">lifetime, and worth it</span>
                  </div>
                  <div className="stat-card">
                    <span className="k"><Clock size={14} /> Next delivery</span>
                    <div className="v" style={{ fontSize: 26 }}>
                      {orders.find((o) => ['paid', 'tailoring', 'ready', 'shipped'].includes(o.status))
                        ? `#${shortId(orders.find((o) => ['paid', 'tailoring', 'ready', 'shipped'].includes(o.status))._id)}`
                        : '—'}
                    </div>
                    <span className="s">on its way soon</span>
                  </div>
                </div>
                <div className="dash-grid-2">
                  <div className="panel">
                    <h3>Latest order</h3>
                    <p className="sub">Your most recent boutique order</p>
                    {orders[0] ? (
                      <OrderSummary order={orders[0]} onPay={() => payNow('order', orders[0]._id)} paying={paying === orders[0]._id} />
                    ) : (
                      <p style={{ color: 'var(--muted)' }}>No orders yet — <Link to="/shop" style={{ color: 'var(--gold-soft)' }}>find your piece</Link>.</p>
                    )}
                  </div>
                  <div className="panel">
                    <h3>Bespoke at a glance</h3>
                    <p className="sub">Your custom requests</p>
                    {bespoke[0] ? (
                      <BespokeSummary b={bespoke[0]} onPay={() => payNow('bespoke', bespoke[0]._id)} paying={paying === bespoke[0]._id} />
                    ) : (
                      <p style={{ color: 'var(--muted)' }}>No bespoke requests — <Link to="/bespoke" style={{ color: 'var(--gold-soft)' }}>request one</Link>.</p>
                    )}
                  </div>
                </div>
              </>
            )}

            {tab === 'orders' && (
              <>
                <div className="dash-head">
                  <div>
                    <span className="eyebrow">Boutique orders</span>
                    <h1>My <em style={{ color: 'var(--gold-soft)' }}>orders</em></h1>
                    <p>Tap any order to follow its journey through the atelier.</p>
                  </div>
                </div>
                <div className="panel">
                  {orders.length === 0 ? (
                    <p style={{ color: 'var(--muted)' }}>No orders yet.</p>
                  ) : (
                    <div className="tbl-wrap">
                    <table className="tbl">
                      <thead><tr><th>Order</th><th>Date</th><th>Pieces</th><th>Total</th><th>Status</th><th></th></tr></thead>
                      <tbody>
                        {orders.map((o) => (
                          <Fragment key={o._id}>
                            <tr onClick={() => setExpanded(expanded === o._id ? null : o._id)} style={{ cursor: 'pointer' }}>
                              <td className="serif" style={{ fontSize: 18 }}>#{shortId(o._id)}</td>
                              <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                              <td>{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                              <td>{fmt(o.total)}</td>
                              <td><span className={badge(o.status)}>{o.status}</span></td>
                              <td><ChevronDown size={16} style={{ transform: expanded === o._id ? 'rotate(180deg)' : '', transition: 'transform .2s' }} /></td>
                            </tr>
                            {expanded === o._id && (
                              <tr key={`${o._id}-x`} className="order-expand">
                                <td colSpan={6}>
                                  <ul>
                                    {o.items.map((i, ix) => (
                                      <li key={ix}><span>{i.name} · Size {i.size} × {i.qty}</span><span>{fmt(i.price * i.qty)}</span></li>
                                    ))}
                                  </ul>
                                  <ul>
                                    <li><span>Delivery to {o.delivery?.city}, {o.delivery?.state}</span><span>{fmt(o.deliveryFee)}</span></li>
                                  </ul>
                                  {o.timeline?.length > 0 && (
                                    <ul className="timeline">
                                      {o.timeline.map((t, ix) => (
                                        <li key={ix}>{t.label}<span>{new Date(t.at).toLocaleString()}</span></li>
                                      ))}
                                    </ul>
                                  )}
                                  {o.status === 'pending' && (
                                    <div style={{ marginTop: 14 }}>
                                      <button className="mini-btn gold" onClick={(e) => { e.stopPropagation(); payNow('order', o._id); }}>
                                        {paying === o._id ? 'Starting payment…' : `Pay ${fmt(o.total)} now`}
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        ))}
                      </tbody>
                    </table>
                    </div>
                  )}
                </div>
              </>
            )}

            {tab === 'bespoke' && (
              <>
                <div className="dash-head">
                  <div>
                    <span className="eyebrow">Custom tailoring</span>
                    <h1>My <em style={{ color: 'var(--gold-soft)' }}>bespoke</em></h1>
                    <p>Approve your quote to begin — then we cut, sew and fit.</p>
                  </div>
                  <Link to="/bespoke" className="btn btn-gold btn-sm">New request</Link>
                </div>
                {bespoke.length === 0 && (
                  <div className="panel"><p style={{ color: 'var(--muted)' }}>No bespoke requests yet.</p></div>
                )}
                {bespoke.map((b) => (
                  <div className="panel" key={b._id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                      <h3>#{shortId(b._id)} — {b.occasion || 'Custom piece'}</h3>
                      <span className={badge(b.status)}>{b.status.replace('-', ' ')}</span>
                    </div>
                    <p className="sub">{b.style}</p>
                    <div className="sum-row"><span>Quoted price</span><span>{b.quotedPrice ? fmt(b.quotedPrice) : 'Awaiting atelier quote'}</span></div>
                    <div className="sum-row"><span>Needed by</span><span>{b.neededBy ? new Date(b.neededBy).toLocaleDateString() : 'Flexible'}</span></div>
                    {b.status === 'quoted' && (
                      <button className="btn btn-gold btn-sm" style={{ marginTop: 14 }} onClick={() => payNow('bespoke', b._id)}>
                        <CreditCard size={14} /> {paying === b._id ? 'Starting payment…' : `Approve & pay ${fmt(b.quotedPrice)}`}
                      </button>
                    )}
                    {b.status === 'requested' && (
                      <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 12 }}>The atelier is reviewing your request — quote lands within 24 hours.</p>
                    )}
                  </div>
                ))}
              </>
            )}

            {tab === 'measure' && (
              <>
                <div className="dash-head">
                  <div>
                    <span className="eyebrow">Your fit profile</span>
                    <h1>My <em style={{ color: 'var(--gold-soft)' }}>measurements</em></h1>
                    <p>Saved once, reused for every bespoke request. All in inches.</p>
                  </div>
                </div>
                <form className="panel" onSubmit={saveMeasures}>
                  <div className="form-grid">
                    {MEASURES.map(([k, label]) => (
                      <div className="field" key={k}>
                        <label>{label} (in)</label>
                        <input
                          className="input"
                          value={measures?.[k] || ''}
                          onChange={(e) => setMeasures({ ...measures, [k]: e.target.value })}
                          placeholder="—"
                        />
                      </div>
                    ))}
                  </div>
                  <button className="btn btn-gold" disabled={saving}>{saving ? 'Saving…' : 'Save measurements'}</button>
                </form>
                <div className="panel">
                  <h3>How to measure</h3>
                  <p className="sub">Three tips for a perfect fit</p>
                  <div className="sum-row"><span>Bust</span><span>Fullest point, tape snug not tight</span></div>
                  <div className="sum-row"><span>Waist</span><span>Natural waistline, one finger of ease</span></div>
                  <div className="sum-row"><span>Hips</span><span>Fullest point, feet together</span></div>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {confirmLogout && (
        <ConfirmDialog
          title="Log out?"
          message="Are you sure you want to log out?"
          confirmLabel="Yes, log out"
          cancelLabel="Stay"
          onConfirm={() => { setConfirmLogout(false); logout(); }}
          onCancel={() => setConfirmLogout(false)}
        />
      )}
    </div>
  );
}

function OrderSummary({ order, onPay, paying }) {
  const { fmt } = useCurrency();
  return (
    <div>
      <div className="sum-row"><span>Order</span><span className="serif" style={{ fontSize: 18 }}>#{shortId(order._id)}</span></div>
      <div className="sum-row"><span>Pieces</span><span>{order.items.reduce((s, i) => s + i.qty, 0)}</span></div>
      <div className="sum-row"><span>Total</span><span>{fmt(order.total)}</span></div>
      <div className="sum-row"><span>Status</span><span className={badge(order.status)}>{order.status}</span></div>
      {order.status === 'pending' && (
        <button className="mini-btn gold" style={{ marginTop: 12 }} onClick={onPay}>
          <Package size={13} style={{ verticalAlign: -2 }} /> {paying ? 'Starting…' : 'Pay now'}
        </button>
      )}
    </div>
  );
}

function BespokeSummary({ b, onPay, paying }) {
  const { fmt } = useCurrency();
  return (
    <div>
      <div className="sum-row"><span>Request</span><span className="serif" style={{ fontSize: 18 }}>#{shortId(b._id)}</span></div>
      <div className="sum-row"><span>Style</span><span style={{ maxWidth: 220, textAlign: 'right' }}>{b.style.slice(0, 60)}{b.style.length > 60 ? '…' : ''}</span></div>
      <div className="sum-row"><span>Quote</span><span>{b.quotedPrice ? fmt(b.quotedPrice) : 'Pending'}</span></div>
      <div className="sum-row"><span>Status</span><span className={badge(b.status)}>{b.status.replace('-', ' ')}</span></div>
      {b.status === 'quoted' && (
        <button className="mini-btn gold" style={{ marginTop: 12 }} onClick={onPay}>
          {paying ? 'Starting…' : 'Approve & pay'}
        </button>
      )}
    </div>
  );
}
