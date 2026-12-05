import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { ShoppingBag, Zap, ShieldCheck, Truck, RefreshCcw, Star } from 'lucide-react';
import api from '../lib/api';
import { useCart } from '../context/CartContext';
import { useCurrency } from '../context/CurrencyContext';
import ProductCard from '../components/ProductCard';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const { fmt } = useCurrency();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [img, setImg] = useState(0);
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    window.scrollTo(0, 0);
    setProduct(null);
    api.get(`/products/${id}`)
      .then(({ data }) => {
        setProduct(data.product);
        setSize(data.product.sizes?.[1] || data.product.sizes?.[0] || 'M');
        return api.get('/products', { params: { category: data.product.category, limit: 4 } });
      })
      .then(({ data }) => setRelated(data.products.filter((p) => p._id !== id).slice(0, 3)))
      .catch(() => {});
  }, [id]);

  if (!product) {
    return <div className="center-page"><div><div className="spinner" /><p>Unveiling the piece…</p></div></div>;
  }

  const sale = product.compareAtPrice > product.price;

  const addToBag = () => {
    add(product, size, qty);
    toast.success(`${product.name} (${size}) added to your bag`);
  };

  return (
    <>
      <div className="wrap detail-grid">
        <motion.div initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
          <div className="gallery-main">
            <img src={product.images?.[img]} alt={product.name} />
          </div>
          {product.images?.length > 1 && (
            <div className="gallery-thumbs">
              {product.images.map((src, i) => (
                <button key={i} className={img === i ? 'on' : ''} onClick={() => setImg(i)}>
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </motion.div>
        <motion.div
          className="detail-info"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <span className="eyebrow">{product.category}</span>
          <h1>{product.name}</h1>
          <span className="rating"><Star size={14} fill="currentColor" /> {product.rating?.toFixed(1)} · {product.reviews} reviews</span>
          <div className="detail-price">
            {fmt(product.price)}
            {sale && <s>{fmt(product.compareAtPrice)}</s>}
          </div>
          <p className="detail-desc">{product.description}</p>
          <div className="detail-meta">
            <div><span>Fabric</span><strong>{product.fabric || 'Premium blend'}</strong></div>
            <div><span>Availability</span><strong>{product.stock > 0 ? `${product.stock} in stock` : 'Made to order'}</strong></div>
            {product.colors?.length > 0 && <div><span>Colours</span><strong>{product.colors.join(' · ')}</strong></div>}
          </div>
          <div className="field">
            <label>Select size</label>
            <div className="size-row">
              {product.sizes.map((s) => (
                <button key={s} className={`size-pill ${size === s ? 'on' : ''}`} onClick={() => setSize(s)}>{s}</button>
              ))}
            </div>
          </div>
          <div className="qty-row">
            <div className="qty">
              <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <span>{qty}</span>
              <button onClick={() => setQty(Math.min(product.stock || 9, qty + 1))}>+</button>
            </div>
            <span style={{ color: 'var(--muted)', fontSize: 14 }}>Need a custom fit? <Link to="/bespoke" style={{ color: 'var(--gold-soft)' }}>Order bespoke</Link></span>
          </div>
          <div className="detail-cta">
            <button className="btn btn-gold" onClick={addToBag}><ShoppingBag size={16} /> Add to bag</button>
            <button className="btn btn-outline" onClick={() => { add(product, size, qty); navigate('/cart'); }}>
              <Zap size={16} /> Buy now
            </button>
          </div>
          <div className="trust-row">
            <div><ShieldCheck size={18} /> Secure Paystack checkout</div>
            <div><Truck size={18} /> Nationwide delivery</div>
            <div><RefreshCcw size={18} /> Easy alterations</div>
          </div>
        </motion.div>
      </div>
      {related.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <span className="eyebrow">Complete the look</span>
            <h2 className="h-section">You may also <em>adore</em></h2>
            <div className="product-grid" style={{ marginTop: 28 }}>
              {related.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
