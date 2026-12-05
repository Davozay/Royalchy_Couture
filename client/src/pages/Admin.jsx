import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutGrid, ShoppingBag, Scissors, Gem, Users, LogOut,
  Banknote, Package, AlertCircle, Plus, Pencil, Trash2, X, Check, Download, Megaphone,
} from 'lucide-react';
import api from '../lib/api';
import { naira, shortId, ORDER_STATUSES, BESPOKE_STATUSES } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import ConfirmDialog from '../components/ConfirmDialog';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'bespoke', label: 'Bespoke', icon: Scissors },
  { id: 'promos', label: 'Promos', icon: Megaphone },
  { id: 'products', label: 'Catalogue', icon: Gem },
  { id: 'customers', label: 'Clients', icon: Users },
];

const CATS = ['Bubu', 'Two-Piece', 'Gown', 'Corset', 'Palazzo', 'Casual', 'Bridal', 'Aso-Ebi'];
const badge = (s) => `badge b-${s}`;
const EMPTY_PROMO = {
  title: '', badge: '', message: '', code: '', discountType: 'percent',
  discountValue: 20, minSubtotal: 0, link: '/shop', active: true, startsAt: '', endsAt: '',
};
const promoLive = (p, at = new Date()) => {
  if (!p.active) return false;
  if (p.startsAt && at < new Date(p.startsAt)) return false;
  if (p.endsAt && at > new Date(p.endsAt)) return false;
  return true;
};
const promoLabel = (p) => {
  if (p.discountType === 'percent') return `${p.discountValue}% off`;
  if (p.discountType === 'fixed') return `${naira(p.discountValue)} off`;
  if (p.discountType === 'free-delivery') return 'Free delivery';
  return 'Announcement';
};
const EMPTY_PRODUCT = {
  name: '', price: '', compareAtPrice: '', category: 'Gown', description: '',
  fabric: '', images: '', sizes: 'XS,S,M,L,XL', colors: '', stock: 10, featured: false, isNewArrival: false,
};

export default function Admin() {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [bespoke, setBespoke] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [editing, setEditing] = useState(null); // product or 'new'
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [quotes, setQuotes] = useState({});
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [promos, setPromos] = useState([]);
  const [promoEditing, setPromoEditing] = useState(null); // promo or 'new'
  const [promoForm, setPromoForm] = useState(EMPTY_PROMO);

  const load = () => {
    api.get('/admin/stats').then(({ data }) => setStats(data)).catch(() => {});
    api.get('/orders').then(({ data }) => setOrders(data.orders)).catch(() => {});
    api.get('/bespoke').then(({ data }) => setBespoke(data.bespoke)).catch(() => {});
    api.get('/products/admin/all').then(({ data }) => setProducts(data.products)).catch(() => {});
    api.get('/admin/customers').then(({ data }) => setCustomers(data.customers)).catch(() => {});
    api.get('/promos/admin/all').then(({ data }) => setPromos(data.promos)).catch(() => {});
  };
  useEffect(() => {
    load();
  }, []);

  const setStatus = async (id, status) => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      toast.success(`Order → ${status}`);
      load();
    } catch { toast.error('Could not update'); }
  };

  const toggleOrderAttended = async (o) => {
    try {
      await api.patch(`/orders/${o._id}/attended`, { attended: !o.attended });
      toast.success(o.attended ? 'Back on your attention list' : 'Marked as attended');
      load();
    } catch { toast.error('Could not update'); }
  };

  const toggleBespokeAttended = async (b) => {
    try {
      await api.patch(`/bespoke/${b._id}/attended`, { attended: !b.attended });
      toast.success(b.attended ? 'Back on your attention list' : 'Marked as attended');
      load();
    } catch { toast.error('Could not update'); }
  };

  const downloadHistory = async () => {
    try {
      const { data } = await api.get('/orders/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([data], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `royalchy-orders-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Order history downloaded');
    } catch { toast.error('Could not download history'); }
  };

  const saveQuote = async (b) => {
    const quotedPrice = Number(quotes[b._id] ?? b.quotedPrice);
    try {
      await api.patch(`/bespoke/${b._id}`, { quotedPrice, status: quotedPrice > 0 ? 'quoted' : b.status });
      toast.success('Quote sent to client');
      load();
    } catch { toast.error('Could not save quote'); }
  };

  const setBespokeStatus = async (id, status) => {
    try {
      await api.patch(`/bespoke/${id}`, { status });
      toast.success(`Request → ${status}`);
      load();
    } catch { toast.error('Could not update'); }
  };

  const openEditor = (p) => {
    setEditing(p || 'new');
    setForm(
      p
        ? { ...EMPTY_PRODUCT, ...p, price: p.price, compareAtPrice: p.compareAtPrice || '', images: (p.images || []).join('\n'), sizes: (p.sizes || []).join(','), colors: (p.colors || []).join(','), stock: p.stock }
        : EMPTY_PRODUCT
    );
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      price: Number(form.price),
      compareAtPrice: Number(form.compareAtPrice) || 0,
      stock: Number(form.stock),
      images: form.images.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean),
      sizes: form.sizes.split(',').map((s) => s.trim()).filter(Boolean),
      colors: form.colors.split(',').map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (editing === 'new') await api.post('/products', payload);
      else await api.put(`/products/${editing._id}`, payload);
      toast.success(editing === 'new' ? 'Piece added to boutique' : 'Piece updated');
      setEditing(null);
      load();
    } catch { toast.error('Could not save piece'); }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Remove this piece from the boutique?')) return;
    await api.delete(`/products/${id}`);
    toast.success('Piece removed');
    load();
  };

  const fmtDateInput = (v) => {
    if (!v) return '';
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const openPromoEditor = (p) => {
    setPromoEditing(p || 'new');
    setPromoForm(
      p
        ? {
            ...EMPTY_PROMO,
            title: p.title || '',
            badge: p.badge || '',
            message: p.message || '',
            code: p.code || '',
            discountType: p.discountType || 'none',
            discountValue: p.discountValue ?? 0,
            minSubtotal: p.minSubtotal ?? 0,
            link: p.link || '/shop',
            active: p.active !== false,
            startsAt: fmtDateInput(p.startsAt),
            endsAt: fmtDateInput(p.endsAt),
          }
        : EMPTY_PROMO
    );
  };

  const savePromo = async (e) => {
    e.preventDefault();
    const payload = {
      ...promoForm,
      code: promoForm.code.toUpperCase().trim(),
      discountValue: Number(promoForm.discountValue) || 0,
      minSubtotal: Number(promoForm.minSubtotal) || 0,
      startsAt: promoForm.startsAt || undefined,
      endsAt: promoForm.endsAt || undefined,
    };
    try {
      if (promoEditing === 'new') await api.post('/promos', payload);
      else await api.put(`/promos/${promoEditing._id}`, payload);
      toast.success(promoEditing === 'new' ? 'Promotion is live' : 'Promotion updated');
      setPromoEditing(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save promotion');
    }
  };

  const deletePromo = async (id) => {
    if (!window.confirm('Delete this promotion? Shoppers will stop seeing it.')) return;
    await api.delete(`/promos/${id}`);
    toast.success('Promotion deleted');
    load();
  };

  const maxDay = Math.max(1, ...(stats?.last7Days?.map((d) => d.total) || [1]));

  return (
    <div className="dash">
      <aside className="side">
        <div className="side-profile">
          <span className="avatar">{user?.name?.[0]?.toUpperCase()}</span>
          <div><strong>{user?.name}</strong><span>Atelier admin</span></div>
        </div>
        <nav>
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
              <t.icon size={17} /> {t.label}
              {t.id === 'orders' && stats?.pendingOrders > 0 && <span className="pill">{stats.pendingOrders}</span>}
              {t.id === 'bespoke' && stats?.awaitingQuote > 0 && <span className="pill">{stats.awaitingQuote}</span>}
            </button>
          ))}
        </nav>
        <div className="side-foot">
          <nav><button onClick={() => setConfirmLogout(true)}><LogOut size={17} /> Log out</button></nav>
        </div>
      </aside>

      <main className="dash-main">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
            {tab === 'overview' && (
              <>
                <div className="dash-head">
                  <div>
                    <span className="eyebrow">Atelier command</span>
                    <h1>The house <em style={{ color: 'var(--gold-soft)' }}>at a glance</em></h1>
                    <p>Revenue, orders and everything needing your eye.</p>
                  </div>
                  <button className="btn btn-gold btn-sm" onClick={() => { setTab('products'); openEditor(null); }}>
                    <Plus size={14} /> New piece
                  </button>
                </div>
                <div className="stat-cards">
                  <div className="stat-card">
                    <span className="k"><Banknote size={14} /> Total revenue</span>
                    <div className="v gold">{naira(stats?.revenue || 0)}</div>
                    <span className="s">shop {naira(stats?.shopRevenue || 0)} · bespoke {naira(stats?.bespokeRevenue || 0)}</span>
                  </div>
                  <div className="stat-card">
                    <span className="k"><Package size={14} /> Orders</span>
                    <div className="v">{stats?.orders || 0}</div>
                    <span className="s">{stats?.inAtelier || 0} currently in the atelier</span>
                  </div>
                  <div className="stat-card">
                    <span className="k"><Scissors size={14} /> Bespoke</span>
                    <div className="v">{stats?.bespokeRequests || 0}</div>
                    <span className="s">{stats?.awaitingQuote || 0} awaiting quote</span>
                  </div>
                  <div className="stat-card">
                    <span className="k"><Users size={14} /> Clients</span>
                    <div className="v">{stats?.customers || 0}</div>
                    <span className="s">{stats?.products || 0} pieces live in boutique</span>
                  </div>
                </div>
                {(stats?.pendingOrders > 0 || stats?.awaitingQuote > 0) && (
                  <div className="panel" style={{ borderColor: 'rgba(240,201,121,0.45)' }}>
                    <h3 style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <AlertCircle size={20} color="var(--gold)" /> Needs your attention
                    </h3>
                    <p className="sub">
                      {stats.pendingOrders > 0 && `${stats.pendingOrders} unpaid order${stats.pendingOrders > 1 ? 's' : ''}`}
                      {stats.pendingOrders > 0 && stats.awaitingQuote > 0 && ' · '}
                      {stats.awaitingQuote > 0 && `${stats.awaitingQuote} bespoke request${stats.awaitingQuote > 1 ? 's' : ''} awaiting quote`}
                    </p>
                  </div>
                )}
                <div className="dash-grid-2">
                  <div className="panel">
                    <h3>Revenue — last 7 days</h3>
                    <p className="sub">Confirmed payments per day</p>
                    <div className="bars">
                      {(stats?.last7Days || []).map((d) => (
                        <div className="bar-col" key={d.label} title={`${d.label}: ${naira(d.total)}`}>
                          <div className="bar" style={{ height: `${Math.max(3, (d.total / maxDay) * 110)}px` }} />
                          <span>{d.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="panel">
                    <h3>Orders by status</h3>
                    <p className="sub">Where every order sits</p>
                    <div className="status-dots">
                      {ORDER_STATUSES.filter((s) => stats?.byStatus?.[s]).map((s) => (
                        <div key={s}><i /><span style={{ textTransform: 'capitalize' }}>{s}</span><b>{stats.byStatus[s]}</b></div>
                      ))}
                      {!stats?.byStatus && <p style={{ color: 'var(--muted)' }}>No orders yet.</p>}
                    </div>
                  </div>
                </div>
                <div className="panel">
                  <h3>Recent orders</h3>
                  <p className="sub">Latest across the boutique</p>
                  <div className="tbl-wrap">
                  <table className="tbl">
                    <thead><tr><th>Order</th><th>Pieces</th><th>Total</th><th>Status</th></tr></thead>
                    <tbody>
                      {(stats?.recentOrders || []).map((o) => (
                        <tr key={o._id}>
                          <td className="serif" style={{ fontSize: 17 }}>#{shortId(o._id)}</td>
                          <td>{o.items}</td>
                          <td>{naira(o.total)}</td>
                          <td><span className={badge(o.status)}>{o.status}</span>{o.attended && <span className="attended-badge" style={{ marginLeft: 8 }}><Check size={12} /> Seen</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                </div>
              </>
            )}

            {tab === 'orders' && (
              <>
                <div className="dash-head">
                  <div>
                    <span className="eyebrow">Fulfilment</span>
                    <h1>All <em style={{ color: 'var(--gold-soft)' }}>orders</em></h1>
                    <p>Move each order through the atelier as it progresses.</p>
                  </div>
                  <button className="btn btn-outline btn-sm" onClick={downloadHistory}>
                    <Download size={14} /> Download history
                  </button>
                </div>
                <div className="panel">
                  <div className="tbl-wrap">
                  <table className="tbl">
                    <thead><tr><th>Order</th><th>Client</th><th>Total</th><th>Status</th><th>Advance to</th><th>Handled</th></tr></thead>
                    <tbody>
                      {orders.map((o) => (
                        <Fragment key={o._id}>
                          <tr className={o.attended ? 'attended-row' : ''}>
                            <td className="serif" style={{ fontSize: 17 }}>#{shortId(o._id)}<br /><small style={{ color: 'var(--muted)' }}>{new Date(o.createdAt).toLocaleDateString()}</small></td>
                            <td>{o.user?.name}<br /><small style={{ color: 'var(--muted)' }}>{o.user?.email}</small></td>
                            <td>{naira(o.total)}</td>
                            <td><span className={badge(o.status)}>{o.status}</span></td>
                            <td>
                              <select className="input" style={{ padding: '9px 12px', fontSize: 13 }} value={o.status} onChange={(e) => setStatus(o._id, e.target.value)}>
                                {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                              </select>
                            </td>
                            <td>
                              <button
                                className={`mini-btn ${o.attended ? 'done' : ''}`}
                                onClick={() => toggleOrderAttended(o)}
                                title={o.attended ? 'Put back on the attention list' : 'Mark as attended to'}
                              >
                                {o.attended ? <><Check size={13} style={{ verticalAlign: -2 }} /> Done</> : 'Attend to'}
                              </button>
                            </td>
                          </tr>
                          <tr className="order-expand">
                            <td colSpan={6}>
                              {o.items.map((i, ix) => `${i.name} · ${i.size} × ${i.qty}`).join('  |  ')}
                              <br /><small style={{ color: 'var(--muted)' }}>→ {o.delivery?.street}, {o.delivery?.city}, {o.delivery?.state} · {o.delivery?.phone}{o.paymentRef && ` · paid via ${o.paymentChannel} (${o.paymentRef.slice(0, 18)}…)`}</small>
                            </td>
                          </tr>
                        </Fragment>
                      ))}
                    </tbody>
                  </table>
                  </div>
                </div>
              </>
            )}

            {tab === 'bespoke' && (
              <>
                <div className="dash-head">
                  <div>
                    <span className="eyebrow">Custom tailoring</span>
                    <h1>Bespoke <em style={{ color: 'var(--gold-soft)' }}>requests</em></h1>
                    <p>Quote fast, sew beautifully. Clients pay on approval.</p>
                  </div>
                </div>
                {bespoke.map((b) => (
                  <div className="panel" key={b._id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                      <h3>#{shortId(b._id)} — {b.user?.name}</h3>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        {b.attended && <span className="attended-badge"><Check size={12} /> Attended</span>}
                        <span className={badge(b.status)}>{b.status.replace('-', ' ')}</span>
                      </div>
                    </div>
                    <p className="sub">{b.style}</p>
                    <div className="sum-row"><span>Fabric</span><span>{b.fabric || '—'} ({b.fabricProvidedBy === 'client' ? 'client provides' : 'atelier sources'})</span></div>
                    <div className="sum-row"><span>Occasion / needed by</span><span>{b.occasion || '—'} · {b.neededBy ? new Date(b.neededBy).toLocaleDateString() : 'flexible'}</span></div>
                    <div className="sum-row"><span>Measurements</span><span style={{ fontSize: 13 }}>{['bust', 'waist', 'hips', 'shoulder'].map((k) => b.measurements?.[k] ? `${k} ${b.measurements[k]}″` : null).filter(Boolean).join(' · ') || '—'}</span></div>
                    {b.inspirationUrl && <div className="sum-row"><span>Inspiration</span><a href={b.inspirationUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--gold-soft)' }}>open link</a></div>}
                    {b.notes && <div className="sum-row"><span>Notes</span><span style={{ maxWidth: 380, textAlign: 'right' }}>{b.notes}</span></div>}
                    <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap', alignItems: 'center' }}>
                      <input
                        className="input"
                        style={{ maxWidth: 200 }}
                        type="number"
                        min={0}
                        placeholder={b.quotedPrice ? `Quoted: ${b.quotedPrice}` : 'Quote price (₦)'}
                        value={quotes[b._id] ?? ''}
                        onChange={(e) => setQuotes({ ...quotes, [b._id]: e.target.value })}
                      />
                      <button className="mini-btn gold" onClick={() => saveQuote(b)}>Send quote</button>
                      <button
                        className={`mini-btn ${b.attended ? 'done' : ''}`}
                        onClick={() => toggleBespokeAttended(b)}
                        title={b.attended ? 'Put back on the attention list' : 'Mark as attended to'}
                      >
                        {b.attended ? <><Check size={13} style={{ verticalAlign: -2 }} /> Attended</> : 'Attend to'}
                      </button>
                      <select className="input" style={{ maxWidth: 200, padding: '9px 12px' }} value={b.status} onChange={(e) => setBespokeStatus(b._id, e.target.value)}>
                        {BESPOKE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      {b.quotedPrice > 0 && <span style={{ color: 'var(--gold-soft)' }}>Current: {naira(b.quotedPrice)}</span>}
                    </div>
                  </div>
                ))}
                {bespoke.length === 0 && <div className="panel"><p style={{ color: 'var(--muted)' }}>No bespoke requests yet.</p></div>}
              </>
            )}

            {tab === 'promos' && (
              <>
                <div className="dash-head">
                  <div>
                    <span className="eyebrow">Advertise to shoppers</span>
                    <h1>Pro<em style={{ color: 'var(--gold-soft)' }}>motions</em></h1>
                    <p>Live promos pop up for shoppers when the boutique loads.</p>
                  </div>
                  <button className="btn btn-gold btn-sm" onClick={() => openPromoEditor(null)}><Plus size={14} /> New promotion</button>
                </div>
                {promos.map((p) => (
                  <div className="panel" key={p._id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                      <h3>{p.badge ? `${p.badge} — ` : ''}{p.title}</h3>
                      <span className={promoLive(p) ? 'attended-badge' : badge('cancelled')}>
                        {promoLive(p) ? 'Live now' : 'Not live'}
                      </span>
                    </div>
                    {p.message && <p className="sub">{p.message}</p>}
                    <div className="sum-row"><span>Offer</span><span>{promoLabel(p)}</span></div>
                    <div className="sum-row"><span>Code</span><span>{p.code || '— (announcement only)'}</span></div>
                    <div className="sum-row"><span>Window</span><span>
                      {p.startsAt ? new Date(p.startsAt).toLocaleString() : 'anytime'}
                      {' → '}
                      {p.endsAt ? new Date(p.endsAt).toLocaleString() : 'until switched off'}
                    </span></div>
                    <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
                      <button className="mini-btn" onClick={() => openPromoEditor(p)}><Pencil size={13} /> Edit</button>
                      <button className="mini-btn danger" onClick={() => deletePromo(p._id)}><Trash2 size={13} /> Delete</button>
                    </div>
                  </div>
                ))}
                {promos.length === 0 && <div className="panel"><p style={{ color: 'var(--muted)' }}>No promotions yet — create your first sale.</p></div>}
              </>
            )}

            {tab === 'products' && (
              <>
                <div className="dash-head">
                  <div>
                    <span className="eyebrow">Boutique catalogue</span>
                    <h1>The <em style={{ color: 'var(--gold-soft)' }}>collection</em></h1>
                    <p>{products.length} pieces live.</p>
                  </div>
                  <button className="btn btn-gold btn-sm" onClick={() => openEditor(null)}><Plus size={14} /> New piece</button>
                </div>
                <div className="panel">
                  <div className="tbl-wrap">
                  <table className="tbl">
                    <thead><tr><th>Piece</th><th>Category</th><th>Price</th><th>Stock</th><th>Flags</th><th></th></tr></thead>
                    <tbody>
                      {products.map((p) => (
                        <tr key={p._id}>
                          <td><span className="prod-cell"><img src={p.images?.[0]} alt="" /><span>{p.name}</span></span></td>
                          <td>{p.category}</td>
                          <td>{naira(p.price)}</td>
                          <td>{p.stock}</td>
                          <td style={{ fontSize: 12, color: 'var(--muted)' }}>
                            {[p.featured && 'Featured', p.isNewArrival && 'New', !p.active && 'Hidden'].filter(Boolean).join(' · ') || '—'}
                          </td>
                          <td>
                            <div className="row-actions">
                              <button className="mini-btn" onClick={() => openEditor(p)}><Pencil size={13} /></button>
                              <button className="mini-btn danger" onClick={() => deleteProduct(p._id)}><Trash2 size={13} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                </div>
              </>
            )}

            {tab === 'customers' && (
              <>
                <div className="dash-head">
                  <div>
                    <span className="eyebrow">Clientele</span>
                    <h1>Our <em style={{ color: 'var(--gold-soft)' }}>clients</em></h1>
                    <p>{customers.length} registered women of elegance.</p>
                  </div>
                </div>
                <div className="panel">
                  <div className="tbl-wrap">
                  <table className="tbl">
                    <thead><tr><th>Client</th><th>Email</th><th>Phone</th><th>Joined</th></tr></thead>
                    <tbody>
                      {customers.map((c) => (
                        <tr key={c._id}>
                          <td>{c.name}</td>
                          <td>{c.email}</td>
                          <td>{c.phone || '—'}</td>
                          <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {promoEditing && (
        <div className="modal-veil" onClick={() => setPromoEditing(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="icon-btn x" onClick={() => setPromoEditing(null)}><X size={17} /></button>
            <span className="eyebrow">{promoEditing === 'new' ? 'New promotion' : 'Edit promotion'}</span>
            <h2>{promoEditing === 'new' ? 'Advertise a sale' : promoForm.title}</h2>
            <form onSubmit={savePromo} style={{ marginTop: 18 }}>
              <div className="field">
                <label>Title *</label>
                <input className="input" required value={promoForm.title} onChange={(e) => setPromoForm({ ...promoForm, title: e.target.value })} placeholder="End of Year Mega Sale" />
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Badge</label>
                  <input className="input" value={promoForm.badge} onChange={(e) => setPromoForm({ ...promoForm, badge: e.target.value })} placeholder="20% OFF" />
                </div>
                <div className="field">
                  <label>Promo code (empty = announcement only)</label>
                  <input className="input" value={promoForm.code} onChange={(e) => setPromoForm({ ...promoForm, code: e.target.value.toUpperCase() })} placeholder="MEGA20" style={{ textTransform: 'uppercase' }} />
                </div>
              </div>
              <div className="field">
                <label>Message</label>
                <textarea className="input" style={{ minHeight: 80 }} value={promoForm.message} onChange={(e) => setPromoForm({ ...promoForm, message: e.target.value })} placeholder="Everything must go — this weekend only." />
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Offer type</label>
                  <select className="input" value={promoForm.discountType} onChange={(e) => setPromoForm({ ...promoForm, discountType: e.target.value })}>
                    <option value="percent">Percent off (%)</option>
                    <option value="fixed">Fixed amount off (₦)</option>
                    <option value="free-delivery">Free delivery</option>
                    <option value="none">No discount (announce only)</option>
                  </select>
                </div>
                <div className="field">
                  <label>{promoForm.discountType === 'percent' ? 'Percent (1–100)' : 'Amount (₦)'}</label>
                  <input
                    className="input" type="number" min={0}
                    max={promoForm.discountType === 'percent' ? 100 : undefined}
                    value={promoForm.discountValue}
                    disabled={promoForm.discountType === 'free-delivery' || promoForm.discountType === 'none'}
                    onChange={(e) => setPromoForm({ ...promoForm, discountValue: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Min. order (₦, 0 = none)</label>
                  <input className="input" type="number" min={0} value={promoForm.minSubtotal} onChange={(e) => setPromoForm({ ...promoForm, minSubtotal: e.target.value })} />
                </div>
                <div className="field">
                  <label>Button link</label>
                  <input className="input" value={promoForm.link} onChange={(e) => setPromoForm({ ...promoForm, link: e.target.value })} placeholder="/shop" />
                </div>
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Starts (empty = now)</label>
                  <input className="input" type="datetime-local" value={promoForm.startsAt} onChange={(e) => setPromoForm({ ...promoForm, startsAt: e.target.value })} />
                </div>
                <div className="field">
                  <label>Ends (empty = until off)</label>
                  <input className="input" type="datetime-local" value={promoForm.endsAt} onChange={(e) => setPromoForm({ ...promoForm, endsAt: e.target.value })} />
                </div>
              </div>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14, marginBottom: 18 }}>
                <input type="checkbox" checked={promoForm.active} onChange={(e) => setPromoForm({ ...promoForm, active: e.target.checked })} /> Active (shows to shoppers)
              </label>
              <button className="btn btn-gold btn-block">{promoEditing === 'new' ? 'Launch promotion' : 'Save changes'}</button>
            </form>
          </div>
        </div>
      )}

      {confirmLogout && (
        <ConfirmDialog
          title="Log out?"
          message="Are you sure you want to log out of the atelier?"
          confirmLabel="Yes, log out"
          cancelLabel="Stay"
          onConfirm={() => { setConfirmLogout(false); logout(); }}
          onCancel={() => setConfirmLogout(false)}
        />
      )}

      {editing && (
        <div className="modal-veil" onClick={() => setEditing(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="icon-btn x" onClick={() => setEditing(null)}><X size={17} /></button>
            <span className="eyebrow">{editing === 'new' ? 'New piece' : 'Edit piece'}</span>
            <h2>{editing === 'new' ? 'Add to the boutique' : form.name}</h2>
            <form onSubmit={saveProduct} style={{ marginTop: 18 }}>
              <div className="field">
                <label>Name</label>
                <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Price (₦)</label>
                  <input className="input" required type="number" min={0} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                </div>
                <div className="field">
                  <label>Compare-at price (sale)</label>
                  <input className="input" type="number" min={0} value={form.compareAtPrice} onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })} />
                </div>
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Category</label>
                  <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {CATS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Stock</label>
                  <input className="input" type="number" min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
                </div>
              </div>
              <div className="field">
                <label>Description</label>
                <textarea className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Fabric</label>
                  <input className="input" value={form.fabric} onChange={(e) => setForm({ ...form, fabric: e.target.value })} />
                </div>
                <div className="field">
                  <label>Sizes (comma separated)</label>
                  <input className="input" value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} />
                </div>
              </div>
              <div className="field">
                <label>Colours (comma separated)</label>
                <input className="input" value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} />
              </div>
              <div className="field">
                <label>Image URLs (one per line)</label>
                <textarea className="input" value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 22, marginBottom: 18 }}>
                <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14 }}>
                  <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured
                </label>
                <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14 }}>
                  <input type="checkbox" checked={form.isNewArrival} onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })} /> New arrival
                </label>
              </div>
              <button className="btn btn-gold btn-block">{editing === 'new' ? 'Add piece' : 'Save changes'}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
