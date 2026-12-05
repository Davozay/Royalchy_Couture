import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Lock } from 'lucide-react';
import api from '../lib/api';
import { naira } from '../lib/format';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    note: '',
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const fee = form.state.toLowerCase().includes('lagos') ? 2500 : form.state ? 4500 : 0;

  const pay = async (e) => {
    e.preventDefault();
    if (!items.length) return;
    setPlacing(true);
    try {
      const { data } = await api.post('/orders', {
        items: items.map((i) => ({ productId: i.productId, size: i.size, qty: i.qty })),
        delivery: form,
      });
      const order = data.order;
      const init = await api.post('/payments/initialize', { kind: 'order', id: order._id });
      clear();
      toast.success('Order placed — completing payment');
      window.location.href = init.data.authorization_url;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not place your order');
      setPlacing(false);
    }
  };

  if (!items.length) {
    return (
      <div className="center-page">
        <div>
          <h2 className="h-section">Nothing to <em>check out</em></h2>
          <p style={{ color: 'var(--muted)', marginBottom: 24 }}>Your bag is empty.</p>
          <button className="btn btn-gold" onClick={() => navigate('/shop')}>Back to boutique</button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <span className="eyebrow">Checkout</span>
          <h1>Almost <em className="serif" style={{ fontStyle: 'italic', color: 'var(--gold-soft)' }}>yours</em></h1>
        </div>
      </div>
      <div className="wrap cart-layout">
        <form className="form-card" onSubmit={pay}>
          <h3 className="serif" style={{ fontSize: 28, marginBottom: 18 }}>Where is it going?</h3>
          <div className="form-grid">
            <div className="field">
              <label>Full name *</label>
              <input className="input" required value={form.name} onChange={(e) => set('name', e.target.value)} />
            </div>
            <div className="field">
              <label>Phone *</label>
              <input className="input" required value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="080…" />
            </div>
          </div>
          <div className="field">
            <label>Street address *</label>
            <input className="input" required value={form.street} onChange={(e) => set('street', e.target.value)} placeholder="House, street, area" />
          </div>
          <div className="form-grid">
            <div className="field">
              <label>City *</label>
              <input className="input" required value={form.city} onChange={(e) => set('city', e.target.value)} />
            </div>
            <div className="field">
              <label>State *</label>
              <input className="input" required value={form.state} onChange={(e) => set('state', e.target.value)} placeholder="Lagos" />
            </div>
          </div>
          <div className="field">
            <label>Delivery note</label>
            <textarea className="input" style={{ minHeight: 70 }} value={form.note} onChange={(e) => set('note', e.target.value)} placeholder="Landmark, preferred time…" />
          </div>
          <button className="btn btn-gold btn-block" disabled={placing}>
            <Lock size={15} /> {placing ? 'Placing your order…' : `Pay ${naira(subtotal + fee)} with Paystack`}
          </button>
          <p className="paystack-note">🔒 Secured by Paystack — card, transfer & USSD accepted</p>
        </form>
        <aside className="summary">
          <h3>Your pieces</h3>
          {items.map((i) => (
            <div className="sum-row" key={i.key}>
              <span>{i.name} · {i.size} × {i.qty}</span>
              <span>{naira(i.price * i.qty)}</span>
            </div>
          ))}
          <div className="sum-row"><span>Subtotal</span><span>{naira(subtotal)}</span></div>
          <div className="sum-row"><span>Delivery</span><span>{fee ? naira(fee) : '—'}</span></div>
          <div className="sum-row total"><span>Total</span><span>{naira(subtotal + fee)}</span></div>
        </aside>
      </div>
    </>
  );
}
