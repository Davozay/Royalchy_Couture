import { useEffect, useMemo, useState } from 'react';
import api from '../lib/api';
import ProductCard from '../components/ProductCard';

const CATS = ['All', 'Bubu', 'Two-Piece', 'Gown', 'Corset', 'Palazzo', 'Casual', 'Bridal', 'Aso-Ebi'];

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('new');

  useEffect(() => {
    setLoading(true);
    api.get('/products', { params: { category, q, sort } })
      .then(({ data }) => setProducts(data.products))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [category, sort]);

  const filtered = useMemo(() => {
    if (!q.trim()) return products;
    return products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
  }, [products, q]);

  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <span className="eyebrow">The Boutique</span>
          <h1>Shop every <em className="serif" style={{ fontStyle: 'italic', color: 'var(--gold-soft)' }}>piece</em></h1>
          <p>Ready-to-wear in sizes XS–XXL. Ships within 48 hours, anywhere in Nigeria.</p>
        </div>
      </div>
      <div className="wrap shop-layout">
        <aside className="filters">
          <h4>Categories</h4>
          <div className="cat-list">
            {CATS.map((c) => (
              <button key={c} className={category === c ? 'on' : ''} onClick={() => setCategory(c)}>
                {c === 'All' ? 'All pieces' : c}
              </button>
            ))}
          </div>
          <h4>The promise</h4>
          <p style={{ color: 'var(--muted)', fontSize: 14, fontWeight: 300 }}>
            Every piece is quality-checked, pressed and packaged by hand before dispatch.
          </p>
        </aside>
        <div>
          <div className="shop-bar">
            <input className="input" placeholder="Search pieces…" value={q} onChange={(e) => setQ(e.target.value)} />
            <select className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="new">Newest first</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </div>
          {loading ? (
            <div className="center-page"><div><div className="spinner" /><p>Opening the boutique…</p></div></div>
          ) : filtered.length === 0 ? (
            <div className="empty">
              <h3>No pieces found</h3>
              <p>Try another search — or request it bespoke and we will make it for you.</p>
            </div>
          ) : (
            <div className="product-grid">
              {filtered.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
