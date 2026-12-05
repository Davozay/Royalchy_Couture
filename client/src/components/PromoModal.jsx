import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { X, Copy, Check, BadgePercent } from 'lucide-react';
import api from '../lib/api';

const SEEN_KEY = 'royalchy_promo_seen';
const DAY = 24 * 60 * 60 * 1000;
const SHOW_ON = ['/', '/shop', '/bespoke', '/atelier', '/cart'];

function readSeen() {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY)) || {};
  } catch {
    return {};
  }
}

export default function PromoModal() {
  const [promo, setPromo] = useState(null);
  const [copied, setCopied] = useState(false);
  const shown = useRef(false);
  const location = useLocation();

  useEffect(() => {
    if (shown.current) return;
    const onShopPage =
      SHOW_ON.includes(location.pathname) || location.pathname.startsWith('/product/');
    if (!onShopPage) return;
    shown.current = true;
    api
      .get('/promos/live')
      .then(({ data }) => {
        const seen = readSeen();
        const fresh = (data.promos || []).find((p) => !seen[p._id] || Date.now() - seen[p._id] > DAY);
        if (fresh) {
          const t = setTimeout(() => setPromo(fresh), 1200);
          return () => clearTimeout(t);
        }
      })
      .catch(() => {});
  }, [location.pathname]);

  useEffect(() => {
    if (!promo) return;
    const onKey = (e) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promo]);

  if (!promo) return null;

  const dismiss = () => {
    try {
      const seen = readSeen();
      seen[promo._id] = Date.now();
      localStorage.setItem(SEEN_KEY, JSON.stringify(seen));
    } catch {
      /* private mode — shows again next visit */
    }
    setPromo(null);
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(promo.code);
      setCopied(true);
      toast.success('Code copied — paste it at checkout');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy — type it at checkout');
    }
  };

  return (
    <div className="modal-veil" onClick={dismiss}>
      <div className="modal promo-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={promo.title}>
        <button className="icon-btn x" onClick={dismiss} aria-label="Close"><X size={17} /></button>
        <span className="promo-kicker"><BadgePercent size={14} /> Royalchy offer</span>
        {(promo.badge) && <div className="promo-badge">{promo.badge}</div>}
        <h2>{promo.title}</h2>
        {promo.message && <p>{promo.message}</p>}
        {promo.code && (
          <button className="promo-code" onClick={copyCode} title="Copy code">
            <span>{promo.code}</span>
            {copied ? <Check size={15} /> : <Copy size={15} />}
          </button>
        )}
        <div className="confirm-actions" style={{ marginTop: 22 }}>
          <button className="btn btn-outline btn-sm" onClick={dismiss}>Maybe later</button>
          <Link to={promo.link || '/shop'} className="btn btn-gold btn-sm" onClick={dismiss}>
            Shop the sale
          </Link>
        </div>
      </div>
    </div>
  );
}
