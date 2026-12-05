import { Link } from 'react-router-dom';
import { Instagram, Facebook, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="site">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            <Link to="/" className="brand">
              <span className="brand-mark">R</span>
              <span className="brand-text">
                <strong>Royalchy</strong>
                <span>Couture</span>
              </span>
            </Link>
            <p>Timeless pieces. Premium finish. Designed for women who wear elegance well.</p>
            <div className="socials">
              <a className="icon-btn" href="https://instagram.com/royalchycouture" target="_blank" rel="noreferrer" aria-label="Instagram">
                <Instagram size={17} />
              </a>
              <a className="icon-btn" href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                <Facebook size={17} />
              </a>
              <a className="icon-btn" href="tel:+2349042979924" aria-label="Call 0904 297 9924">
                <Phone size={17} />
              </a>
            </div>
          </div>
          <div>
            <h4>Boutique</h4>
            <ul>
              <li><Link to="/shop">Shop all pieces</Link></li>
              <li><Link to="/bespoke">Bespoke tailoring</Link></li>
              <li><Link to="/atelier">Our atelier</Link></li>
              <li><Link to="/cart">Shopping bag</Link></li>
            </ul>
          </div>
          <div>
            <h4>Client care</h4>
            <ul>
              <li><Link to="/dashboard">Track my order</Link></li>
              <li><Link to="/bespoke">Size &amp; measurements</Link></li>
              <li><Link to="/atelier">Delivery, nationwide</Link></li>
              <li><Link to="/login">Login / Register</Link></li>
            </ul>
          </div>
          <div>
            <h4>Atelier</h4>
            <ul>
              <li style={{ display: 'flex', gap: 8 }}><MapPin size={15} /> Lagos, Nigeria — delivering nationwide</li>
              <li style={{ display: 'flex', gap: 8 }}><Phone size={15} /> <a href="tel:+2349042979924">0904 297 9924</a></li>
              <li>Mon – Sat, 9am – 6pm</li>
              <li>@royalchycouture</li>
              <li>Secure payments via Paystack</li>
            </ul>
          </div>
        </div>
        <div className="foot-base">
          <span>© {new Date().getFullYear()} Royalchy Couture. All rights reserved.</span>
          <span>Elegant Luxury, Tailored For You.</span>
          <span>Created by <a href="https://daveozay.vercel.app" target="_blank" rel="noreferrer" style={{ color: 'var(--gold-soft)' }}>Daveozay</a></span>
        </div>
      </div>
    </footer>
  );
}
