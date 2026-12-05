import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Send } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import Reveal from '../components/Reveal';

const MEASURES = [
  ['bust', 'Bust (inches)'],
  ['waist', 'Waist (inches)'],
  ['hips', 'Hips (inches)'],
  ['shoulder', 'Shoulder (inches)'],
  ['topLength', 'Top length (inches)'],
  ['skirtLength', 'Skirt length (inches)'],
  ['gownLength', 'Gown length (inches)'],
  ['sleeve', 'Sleeve (inches)'],
];

export default function Bespoke() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({
    style: '',
    fabric: '',
    fabricProvidedBy: 'atelier',
    occasion: '',
    neededBy: '',
    inspirationUrl: '',
    notes: '',
    measurements: { ...(user?.measurements || {}) },
  });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setM = (k, v) => setForm((f) => ({ ...f, measurements: { ...f.measurements, [k]: v } }));

  const submit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please log in to request bespoke tailoring');
      navigate('/login', { state: { from: '/bespoke' } });
      return;
    }
    setSending(true);
    try {
      await api.post('/bespoke', form);
      toast.success('Request received — the atelier will send your quote shortly');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send your request');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <span className="eyebrow">Bespoke Atelier</span>
          <h1>Made for <em className="serif" style={{ fontStyle: 'italic', color: 'var(--gold-soft)' }}>you alone</em></h1>
          <p>Describe your dream piece, send your measurements — receive a quote within 24 hours, then pay securely with Paystack.</p>
        </div>
      </div>
      <div className="wrap" style={{ padding: '44px 0 90px', maxWidth: 860 }}>
        <Reveal>
          <form className="form-card" onSubmit={submit}>
            <div className="field">
              <label>Style description *</label>
              <textarea
                className="input"
                placeholder="e.g. Sweetheart corset gown with dramatic sleeves for my sister's wedding…"
                value={form.style}
                onChange={(e) => set('style', e.target.value)}
                required
              />
            </div>
            <div className="form-grid">
              <div className="field">
                <label>Fabric preference</label>
                <input className="input" placeholder="e.g. Gold lace, duchess satin…" value={form.fabric} onChange={(e) => set('fabric', e.target.value)} />
              </div>
              <div className="field">
                <label>Who provides fabric?</label>
                <select className="input" value={form.fabricProvidedBy} onChange={(e) => set('fabricProvidedBy', e.target.value)}>
                  <option value="atelier">Atelier sources it</option>
                  <option value="client">I will provide it</option>
                </select>
              </div>
            </div>
            <div className="form-grid">
              <div className="field">
                <label>Occasion</label>
                <input className="input" placeholder="e.g. Wedding, owambe, dinner…" value={form.occasion} onChange={(e) => set('occasion', e.target.value)} />
              </div>
              <div className="field">
                <label>Needed by</label>
                <input className="input" type="date" value={form.neededBy} onChange={(e) => set('neededBy', e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label>Inspiration link (Instagram, Pinterest…)</label>
              <input className="input" placeholder="https://" value={form.inspirationUrl} onChange={(e) => set('inspirationUrl', e.target.value)} />
            </div>
            <div className="divider-orn">✦ &nbsp; Your measurements &nbsp; ✦</div>
            <div className="form-grid">
              {MEASURES.map(([k, label]) => (
                <div className="field" key={k}>
                  <label>{label}</label>
                  <input
                    className="input"
                    placeholder="—"
                    value={form.measurements[k] || ''}
                    onChange={(e) => setM(k, e.target.value)}
                  />
                </div>
              ))}
            </div>
            <div className="field">
              <label>Extra notes for the tailor</label>
              <textarea className="input" placeholder="Fit preferences, lining, slit height…" value={form.notes} onChange={(e) => set('notes', e.target.value)} />
            </div>
            <button className="btn btn-gold btn-block" disabled={sending}>
              <Send size={15} /> {sending ? 'Sending to atelier…' : 'Request my quote'}
            </button>
            <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 13, marginTop: 14 }}>
              No payment now — you only pay after approving your quote.
            </p>
          </form>
        </Reveal>
      </div>
    </>
  );
}
