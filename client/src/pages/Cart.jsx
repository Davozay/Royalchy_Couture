import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCurrency } from '../context/CurrencyContext';

export default function Cart() {
  const { items, updateQty, remove, subtotal } = useCart();
  const { fmt } = useCurrency();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="center-page">
        <div>
          <ShoppingBag size={44} color="var(--gold)" style={{ margin: '0 auto 18px' }} />
          <h2 className="h-section">Your bag is <em>empty</em></h2>
          <p style={{ color: 'var(--muted)', marginBottom: 24 }}>Your next favourite outfit is waiting in the boutique.</p>
          <Link to="/shop" className="btn btn-gold">Explore the collection</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <span className="eyebrow">Shopping Bag</span>
          <h1>{items.length} {items.length === 1 ? 'piece' : 'pieces'}, <em className="serif" style={{ fontStyle: 'italic', color: 'var(--gold-soft)' }}>chosen well</em></h1>
        </div>
      </div>
      <div className="wrap cart-layout">
        <div>
          {items.map((i) => (
            <div className="cart-item" key={i.key}>
              <img src={i.image} alt={i.name} onClick={() => navigate(`/product/${i.productId}`)} style={{ cursor: 'pointer' }} />
              <div>
                <h3>{i.name}</h3>
                <p className="muted">Size {i.size} · {fmt(i.price)} each</p>
                <div className="qty" style={{ marginTop: 12 }}>
                  <button onClick={() => updateQty(i.key, i.qty - 1)}>−</button>
                  <span>{i.qty}</span>
                  <button onClick={() => updateQty(i.key, i.qty + 1)}>+</button>
                </div>
              </div>
              <div className="cart-item-right">
                <strong className="serif" style={{ fontSize: 24, color: 'var(--gold-soft)' }}>{fmt(i.price * i.qty)}</strong>
                <button className="remove-link" onClick={() => remove(i.key)}><Trash2 size={14} /> Remove</button>
              </div>
            </div>
          ))}
        </div>
        <aside className="summary">
          <h3>Summary</h3>
          <div className="sum-row"><span>Subtotal</span><span>{fmt(subtotal)}</span></div>
          <div className="sum-row"><span>Delivery</span><span>At checkout</span></div>
          <div className="sum-row total"><span>Total</span><span>{fmt(subtotal)}</span></div>
          <button className="btn btn-gold btn-block" style={{ marginTop: 18 }} onClick={() => navigate('/checkout')}>
            Checkout <ArrowRight size={15} />
          </button>
          <Link to="/shop" className="link-arrow" style={{ marginTop: 16, justifyContent: 'center', display: 'flex' }}>
            Continue shopping
          </Link>
        </aside>
      </div>
    </>
  );
}
