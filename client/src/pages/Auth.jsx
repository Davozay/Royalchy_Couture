import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Check, Eye, EyeOff, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const U = (id) => `https://images.unsplash.com/${id}?q=80&w=900&auto=format&fit=crop`;

// Mirrors server/src/utils/password.js — keep the two in sync.
const PASSWORD_RULES = [
  { id: 'length', label: 'At least 8 characters', test: (pw) => pw.length >= 8 },
  { id: 'lower', label: 'One lowercase letter (a–z)', test: (pw) => /[a-z]/.test(pw) },
  { id: 'upper', label: 'One uppercase letter (A–Z)', test: (pw) => /[A-Z]/.test(pw) },
  { id: 'digit', label: 'One number (0–9)', test: (pw) => /\d/.test(pw) },
  { id: 'symbol', label: 'One symbol (!@#$…)', test: (pw) => /[^A-Za-z0-9]/.test(pw) },
];

const STRENGTH_LABELS = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong', 'Strong'];

function PasswordField({ value, onChange, placeholder, autoComplete, label }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="field">
      <label>{label}</label>
      <div className="pw-wrap">
        <input
          className="input"
          type={visible ? 'text' : 'password'}
          required
          minLength={8}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
        <button
          type="button"
          className="pw-toggle"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          title={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

function StrengthMeter({ password }) {
  const met = useMemo(() => PASSWORD_RULES.filter((r) => r.test(password)).length, [password]);
  if (!password) return null;
  return (
    <div className="pw-meter" aria-live="polite">
      <div className="pw-bar">
        {PASSWORD_RULES.map((r, i) => (
          <i key={r.id} className={i < met ? 'on' : ''} />
        ))}
      </div>
      <span className={`pw-label s${met}`}>{STRENGTH_LABELS[met]}</span>
      <ul className="pw-rules">
        {PASSWORD_RULES.map((r) => {
          const ok = r.test(password);
          return (
            <li key={r.id} className={ok ? 'ok' : ''}>
              {ok ? <Check size={13} /> : <X size={13} />} {r.label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}`);
      navigate(location.state?.from || (user.role === 'admin' ? '/admin' : '/dashboard'));
    } catch (error) {
      setErr(error.response?.data?.message || 'Could not log you in');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-visual">
        <img src={U('photo-1581044777550-4cfa60707c03')} alt="Royalchy muse" />
        <blockquote>“Elegance is the only beauty that never fades.”<small>Royalchy Couture</small></blockquote>
      </div>
      <div className="auth-form">
        <div className="auth-card">
          <span className="eyebrow">Welcome back</span>
          <h1>Log <em style={{ color: 'var(--gold-soft)' }}>in</em></h1>
          <p>Your bag, orders and measurements are waiting.</p>
          {err && <div className="err">{err}</div>}
          <form onSubmit={submit}>
            <div className="field">
              <label>Email</label>
              <input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
            </div>
            <PasswordField
              label="Password"
              autoComplete="current-password"
              value={form.password}
              onChange={(password) => setForm({ ...form, password })}
              placeholder="••••••••"
            />
            <button className="btn btn-gold btn-block" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
          </form>
          <p className="auth-switch">New to Royalchy? <Link to="/register">Create an account</Link></p>
        </div>
      </div>
    </div>
  );
}

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const strong = useMemo(
    () => PASSWORD_RULES.every((r) => r.test(form.password)),
    [form.password]
  );

  const submit = async (e) => {
    e.preventDefault();
    if (!strong) {
      setErr('Please meet every password rule below first.');
      return;
    }
    setBusy(true);
    setErr('');
    try {
      const user = await register(form);
      toast.success(`Welcome to the house, ${user.name.split(' ')[0]}`);
      navigate('/dashboard');
    } catch (error) {
      setErr(error.response?.data?.message || 'Could not create your account');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-visual">
        <img src={U('photo-1594633312681-425c7b97ccd1')} alt="Royalchy style" />
        <blockquote>“The world is your runway.”<small>myTailorstyled by Royalchy</small></blockquote>
      </div>
      <div className="auth-form">
        <div className="auth-card">
          <span className="eyebrow">Join the house</span>
          <h1>Create <em style={{ color: 'var(--gold-soft)' }}>account</em></h1>
          <p>Shop faster, track orders and save your measurements.</p>
          {err && <div className="err">{err}</div>}
          <form onSubmit={submit}>
            <div className="field">
              <label>Full name</label>
              <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Adaeze Obi" />
            </div>
            <div className="form-grid">
              <div className="field">
                <label>Email</label>
                <input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
              </div>
              <div className="field">
                <label>Phone</label>
                <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="080…" />
              </div>
            </div>
            <PasswordField
              label="Password"
              autoComplete="new-password"
              value={form.password}
              onChange={(password) => setForm({ ...form, password })}
              placeholder="8+ characters, mixed case, number & symbol"
            />
            <StrengthMeter password={form.password} />
            <button className="btn btn-gold btn-block" disabled={busy || !strong}>
              {busy ? 'Creating…' : 'Create account'}
            </button>
          </form>
          <p className="auth-switch">Already a client? <Link to="/login">Log in</Link></p>
        </div>
      </div>
    </div>
  );
}
