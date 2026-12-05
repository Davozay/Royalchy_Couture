import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';

export default function ProductCard({ product, index = 0 }) {
  const navigate = useNavigate();
  const { fmt } = useCurrency();
  const sale = product.compareAtPrice > product.price;

  return (
    <motion.article
      className="pcard"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, delay: (index % 3) * 0.08 }}
    >
      <div className="pcard-media" onClick={() => navigate(`/product/${product._id}`)} style={{ cursor: 'pointer' }}>
        <img
          src={product.images?.[0]}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src =
              'data:image/svg+xml,' +
              encodeURIComponent(
                `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="760"><rect width="600" height="760" fill="#211c16"/><text x="300" y="390" font-family="Georgia" font-size="42" fill="#c9a24b" text-anchor="middle" font-style="italic">Royalchy</text></svg>`
              );
          }}
        />
        <div className="pcard-tags">
          {product.isNewArrival && <span className="tag">New</span>}
          {sale && <span className="tag sale">Sale</span>}
        </div>
        <button className="pcard-quick" onClick={(e) => { e.stopPropagation(); navigate(`/product/${product._id}`); }}>
          View piece
        </button>
      </div>
      <div className="pcard-body">
        <span className="pcard-cat">{product.category}</span>
        <Link to={`/product/${product._id}`}>
          <h3 className="pcard-name">{product.name}</h3>
        </Link>
        <div className="pcard-row">
          <span className="price">
            {fmt(product.price)}
            {sale && <s>{fmt(product.compareAtPrice)}</s>}
          </span>
          <span className="rating">
            <Star size={13} fill="currentColor" /> {product.rating?.toFixed(1)} ({product.reviews})
          </span>
        </div>
      </div>
    </motion.article>
  );
}
