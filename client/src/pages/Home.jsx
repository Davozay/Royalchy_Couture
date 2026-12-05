import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Scissors, Ruler, Sparkles, Truck } from 'lucide-react';
import api from '../lib/api';
import Reveal from '../components/Reveal';
import ProductCard from '../components/ProductCard';
import { useCurrency } from '../context/CurrencyContext';

const U = (id, w = 900) => `https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`;
const HERO_BG = U('photo-1490481651871-ab68de25d43d', 1800);
const HERO_CARD = U('photo-1595777457583-95e059d581b8', 700);
const STORY_MAIN = U('photo-1558769132-cb1aea458c5e', 800);
const STORY_FLOAT = U('photo-1539008835657-9e8e9680c956', 500);

const MARQUEE = ['Bespoke Tailoring', 'Ready-to-Wear', 'Aso-Ebi', 'Bridal', 'Corsets & Two-Pieces', 'Nationwide Delivery'];

const STEPS = [
  { n: '01', icon: Ruler, title: 'Share your vision', text: 'Send your style, occasion and measurements — or book a fitting and let us take them.' },
  { n: '02', icon: Scissors, title: 'Cut & tailored', text: 'Our tailors cut your fabric and sew your piece with a premium, clean finish.' },
  { n: '03', icon: Sparkles, title: 'Fitting & finesse', text: 'We refine every seam until the fit sits exactly right on you.' },
  { n: '04', icon: Truck, title: 'Delivered nationwide', text: 'Pressed, packaged and dispatched to your doorstep, anywhere in Nigeria.' },
];

const QUOTES = [
  { text: 'My corset two-piece fits like it was painted on. The finishing is honestly premium.', name: 'Adaeze O.', meta: 'Lagos — Corset Set' },
  { text: 'Ordered Wednesday, wore it to owambe Saturday. Strangers stopped me for pictures.', name: 'Funmi A.', meta: 'Abuja — Aso-Ebi Gown' },
  { text: 'Sent my measurements online and the bubu arrived perfect. Royalchy is my plug forever.', name: 'Chiamaka N.', meta: 'Enugu — Silk Bubu' },
];

const LOOKS = [
  { img: U('photo-1515886657613-9f3515b0c78f', 600), cap: 'Owambe season' },
  { img: U('photo-1581044777550-4cfa60707c03', 600), cap: 'Evening muse' },
  { img: U('photo-1610030469983-98e550d6193c', 600), cap: 'Heritage print' },
  { img: U('photo-1509631179647-0177331693ae', 600), cap: 'Bridal morning' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const { fmt } = useCurrency();
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const bgY = useTransform(scrollY, [0, 800], [0, reduce ? 0 : 120]);

  useEffect(() => {
    api.get('/products', { params: { featured: true, limit: 8 } })
      .then(({ data }) => setFeatured(data.products))
      .catch(() => {});
  }, []);

  return (
    <>
      {/* HERO — asymmetric editorial */}
      <section className="hero">
        <motion.div className="hero-bg" style={{ y: bgY }}>
          <img src={HERO_BG} alt="Royalchy Couture editorial" />
        </motion.div>
        <div className="hero-grid">
          <motion.div
            className="hero-copy"
            initial={reduce ? {} : { opacity: 0, x: -36 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, ease: [0.2, 0.6, 0.2, 1] }}
          >
            <span className="eyebrow">RC Couture — Lagos · Nationwide</span>
            <h1 className="h-display" style={{ marginTop: 18 }}>
              Elegance, <em>tailored</em>
              <br />for the woman
              <br />you are.
            </h1>
            <p className="strap">
              Timeless pieces with a premium finish — bubus, corsets, two-pieces and
              aso-ebi, made to your measurements and delivered to your door.
            </p>
            <div className="hero-cta">
              <Link to="/shop" className="btn btn-gold">Shop the collection <ArrowRight size={16} /></Link>
              <Link to="/bespoke" className="btn btn-outline">Book bespoke</Link>
            </div>
            <div className="hero-meta">
              <div><strong>500+</strong><span>Pieces delivered</span></div>
              <div><strong>4.9★</strong><span>Client rating</span></div>
              <div><strong>36</strong><span>States served</span></div>
            </div>
          </motion.div>
          <motion.figure
            className="hero-card"
            initial={reduce ? {} : { opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.25 }}
          >
            <div className="frame">
              <img src={HERO_CARD} alt="Adéola Silk Bubu" />
            </div>
            <figcaption>
              <strong>Adéola Silk Bubu</strong>
              <span>{fmt(48500)}</span>
            </figcaption>
            <Link to="/shop" className="link-arrow" style={{ marginTop: 10 }}>Shop bestsellers <ArrowUpRight size={15} /></Link>
          </motion.figure>
        </div>
        <div className="scroll-hint">Scroll <i /></div>
      </section>

      {/* MARQUEE */}
      <div className="marquee" aria-hidden>
        <div className="marquee-track">
          {[0, 1].map((half) => (
            <span key={half}>{MARQUEE.join('   ')}</span>
          ))}
        </div>
      </div>

      {/* FEATURED RAIL */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <div className="rail-head">
              <div>
                <span className="eyebrow">The Collection</span>
                <h2 className="h-section">Pieces she <em>reaches for</em></h2>
              </div>
              <Link to="/shop" className="link-arrow">View all <ArrowRight size={15} /></Link>
            </div>
          </Reveal>
          <div className="rail">
            {featured.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
          </div>
        </div>
      </section>

      {/* STORY — light editorial split */}
      <section className="section band-light on-light">
        <div className="wrap split">
          <Reveal className="frame-stack">
            <div className="frame-main"><img src={STORY_MAIN} alt="Inside the Royalchy atelier" /></div>
            <div className="frame-float"><img src={STORY_FLOAT} alt="Detail of a Royalchy gown" /></div>
          </Reveal>
          <div>
            <Reveal>
              <span className="eyebrow">The House of Royalchy</span>
              <h2 className="h-section">Elegant luxury, <em>tailored for you</em></h2>
              <p className="lede">
                Royalchy Couture began with one belief — that every woman deserves clothes
                cut for her body, not her size label. From everyday wraps to bridal
                mornings, each piece leaves our atelier pressed, finished and personal.
              </p>
              <div className="stat-row">
                <div><strong>100%</strong><span>Hand-finished</span></div>
                <div><strong>7–10</strong><span>Days, bespoke</span></div>
                <div><strong>Send a DM</strong><span>@royalchycouture</span></div>
              </div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link to="/atelier" className="btn btn-dark">Inside the atelier</Link>
                <Link to="/bespoke" className="btn btn-outline" style={{ color: 'var(--ink)', borderColor: 'rgba(14,13,10,0.3)' }}>Start bespoke</Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">How bespoke works</span>
            <h2 className="h-section">From your idea to <em>your doorstep</em></h2>
          </Reveal>
          <div className="process">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.06}>
                <div className="step">
                  <span className="step-num">{s.n}</span>
                  <div>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                  <Link to="/bespoke" className="link-arrow"><s.icon size={20} /></Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">Worn & loved</span>
            <h2 className="h-section">Women who wear <em>elegance well</em></h2>
          </Reveal>
          <div className="quotes">
            {QUOTES.map((q, i) => (
              <Reveal key={q.name} delay={i * 0.08}>
                <div className="quote">
                  <div className="rating">{'★★★★★'}</div>
                  <p>{q.text}</p>
                  <footer><i>{q.name[0]}</i><div><strong>{q.name}</strong><span>{q.meta}</span></div></footer>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* LOOKBOOK */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal>
            <div className="rail-head">
              <div>
                <span className="eyebrow">@royalchycouture</span>
                <h2 className="h-section">The world is <em>your runway</em></h2>
              </div>
              <a className="link-arrow" href="https://instagram.com/royalchycouture" target="_blank" rel="noreferrer">
                Follow <ArrowUpRight size={15} />
              </a>
            </div>
          </Reveal>
          <div className="look-grid">
            {LOOKS.map((l, i) => (
              <Reveal key={l.cap} delay={i * 0.07}>
                <figure>
                  <img src={l.img} alt={l.cap} loading="lazy" />
                  <figcaption>{l.cap}</figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section cta-band">
        <div className="wrap cta-grid">
          <Reveal>
            <span className="eyebrow" style={{ color: 'var(--gold-soft)' }}>Your next favourite outfit</span>
            <h2 className="h-section" style={{ color: 'var(--ivory)' }}>Starts here. <em>Send a DM</em> or shop now.</h2>
            <p className="lede" style={{ color: '#cfe3d6' }}>Ready-to-wear ships in 48 hours. Bespoke takes 7–10 days — worth every one.</p>
          </Reveal>
          <Reveal delay={0.1}>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/shop" className="btn btn-gold">Shop now</Link>
              <Link to="/bespoke" className="btn btn-outline">Request bespoke</Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
