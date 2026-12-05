import { Link } from 'react-router-dom';
import { Crown, Gem, HeartHandshake, MapPin, Clock, Instagram } from 'lucide-react';
import Reveal from '../components/Reveal';

const U = (id, w = 900) => `https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`;

const VALUES = [
  { icon: Crown, title: 'Royalty in every seam', text: 'Structured bodices, clean linings, hand-finished hems. We sew like the world is watching — because on you, it will be.' },
  { icon: Gem, title: 'Premium, honestly priced', text: 'Quality fabrics and true craftsmanship without the mystery markup. Your quote is your price.' },
  { icon: HeartHandshake, title: 'Fit, guaranteed', text: 'Between size? Special request? We alter and adjust until your piece sits exactly right.' },
];

export default function Atelier() {
  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <span className="eyebrow">Our Atelier</span>
          <h1>The house of <em className="serif" style={{ fontStyle: 'italic', color: 'var(--gold-soft)' }}>Royalchy</em></h1>
          <p>RC Couture — timeless pieces, premium finish, designed for women who wear elegance well.</p>
        </div>
      </div>

      <section className="section band-light on-light">
        <div className="wrap split">
          <div>
            <Reveal>
              <span className="eyebrow">Our story</span>
              <h2 className="h-section">From a single machine to <em>your runway</em></h2>
              <p className="lede">
                Royalchy began as @royalchycloset — one tailor, one machine, and a long
                waiting list of women who wanted clothes that actually fit. Today our
                atelier cuts bubus, corsets, gowns and aso-ebi for clients in every
                corner of Nigeria.
              </p>
              <br />
              <p className="lede">
                What never changed: every piece is cut to real bodies, finished by hand,
                and pressed before it leaves for your doorstep. The world is your
                runway — we just make the outfit.
              </p>
            </Reveal>
          </div>
          <Reveal className="frame-stack">
            <div className="frame-main"><img src={U('photo-1445205170230-053b83016050')} alt="Curated Royalchy rail" /></div>
            <div className="frame-float"><img src={U('photo-1558769132-cb1aea458c5e', 500)} alt="Atelier detail" /></div>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">What we stand for</span>
            <h2 className="h-section">Three promises, <em>kept daily</em></h2>
          </Reveal>
          <div className="process">
            {VALUES.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.06}>
                <div className="step">
                  <span className="step-num">0{i + 1}</span>
                  <div>
                    <h3>{v.title}</h3>
                    <p>{v.text}</p>
                  </div>
                  <span className="link-arrow"><v.icon size={20} /></span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section cta-band">
        <div className="wrap cta-grid">
          <Reveal>
            <span className="eyebrow" style={{ color: 'var(--gold-soft)' }}>Visit or DM</span>
            <h2 className="h-section" style={{ color: 'var(--ivory)' }}>Come say <em>hello</em></h2>
            <p className="lede" style={{ color: '#cfe3d6' }}>
              <MapPin size={15} style={{ verticalAlign: -2 }} /> Lagos, Nigeria — delivering nationwide
              <br /><Clock size={15} style={{ verticalAlign: -2 }} /> Mon–Sat, 9am–6pm
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <a className="btn btn-gold" href="https://instagram.com/royalchycouture" target="_blank" rel="noreferrer">
                <Instagram size={16} /> @royalchycouture
              </a>
              <Link to="/bespoke" className="btn btn-outline">Book a fitting</Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
