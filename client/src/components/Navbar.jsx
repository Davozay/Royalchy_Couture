import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Menu, X, LayoutDashboard, Globe } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { CURRENCIES } from '../lib/format';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { count } = useCart();
  const { user, isAdmin } = useAuth();
  const { currency, setCurrency } = useCurrency();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="wrap nav-inner">
          <Link to="/" className="brand" onClick={() => setOpen(false)}>
            <span className="brand-mark">R</span>
            <span className="brand-text">
              <strong>Royalchy</strong>
              <span>Couture</span>
            </span>
          </Link>
          <nav className="nav-links">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/shop">Shop</NavLink>
            <NavLink to="/bespoke">Bespoke</NavLink>
            <NavLink to="/atelier">Atelier</NavLink>
          </nav>
          <div className="nav-actions">
            <label className="currency-pick" title="Display currency">
              <Globe size={15} />
              <select value={currency} onChange={(e) => setCurrency(e.target.value)} aria-label="Display currency">
                {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.code}</option>)}
              </select>
            </label>
            <button className="icon-btn" onClick={() => navigate('/cart')} aria-label="Shopping bag">
              <ShoppingBag size={18} />
              {count > 0 && <span className="cart-count">{count}</span>}
            </button>
            <button
              className="icon-btn"
              onClick={() => navigate(user ? (isAdmin ? '/admin' : '/dashboard') : '/login')}
              aria-label="Account"
            >
              {user && isAdmin ? <LayoutDashboard size={18} /> : <User size={18} />}
            </button>
            <button className="icon-btn burger" onClick={() => setOpen(!open)} aria-label="Menu">
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        {open && (
          <div className="mobile-menu">
            <Link to="/" onClick={() => setOpen(false)}>Home</Link>
            <Link to="/shop" onClick={() => setOpen(false)}>Shop</Link>
            <Link to="/bespoke" onClick={() => setOpen(false)}>Bespoke</Link>
            <Link to="/atelier" onClick={() => setOpen(false)}>Atelier</Link>
            <Link to={user ? (isAdmin ? '/admin' : '/dashboard') : '/login'} onClick={() => setOpen(false)}>
              {user ? 'My Account' : 'Login / Register'}
            </Link>
          </div>
        )}
      </header>
    </>
  );
}
