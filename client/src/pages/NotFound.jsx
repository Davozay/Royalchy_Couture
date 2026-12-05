import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Ghost } from 'lucide-react';

export default function NotFound() {
  const reduce = useReducedMotion();
  return (
    <div className="center-page">
      <motion.div
        initial={reduce ? {} : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.2, 0.6, 0.2, 1] }}
      >
        <Ghost size={40} color="var(--gold)" style={{ margin: '0 auto 10px' }} />
        <div className="notfound-code" aria-hidden>404</div>
        <span className="eyebrow" style={{ justifyContent: 'center' }}>Lost in the atelier</span>
        <h1 className="h-section">This piece <em>doesn&apos;t exist</em></h1>
        <p style={{ color: 'var(--muted)', marginBottom: 28, fontWeight: 300 }}>
          It may have been moved, removed, or never existed.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-gold">Back home</Link>
          <Link to="/shop" className="btn btn-outline">
            Shop the collection <ArrowRight size={15} />
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
