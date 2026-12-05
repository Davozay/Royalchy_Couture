import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle } from 'lucide-react';
import api from '../lib/api';

export default function PaymentCallback() {
  const [params] = useSearchParams();
  const [state, setState] = useState({ status: 'verifying' });

  useEffect(() => {
    const reference = params.get('reference') || params.get('trxref');
    const demo = params.get('demo');
    const kind = params.get('kind') || 'order';
    const id = params.get('id');
    if (!reference) {
      setState({ status: 'failed' });
      return;
    }
    // For live Paystack flow, kind/id come from tx metadata on the server side;
    // the reference itself encodes them as fallback.
    let k = kind;
    let orderId = id;
    if (!demo && !id && reference.startsWith('RC-')) {
      const parts = reference.split('-');
      k = parts[1] === 'B' ? 'bespoke' : 'order';
      orderId = parts[2];
    }
    api.post('/payments/verify', { reference, kind: k, id: orderId, demo })
      .then(({ data }) => setState({ status: 'success', ...data }))
      .catch(() => setState({ status: 'failed' }));
  }, [params]);

  if (state.status === 'verifying') {
    return <div className="center-page"><div><div className="spinner" /><h2 className="h-section">Confirming <em>payment…</em></h2></div></div>;
  }

  if (state.status === 'failed') {
    return (
      <div className="center-page">
        <div>
          <XCircle size={52} color="#e89aa2" style={{ margin: '0 auto 16px' }} />
          <h2 className="h-section">Payment <em>not confirmed</em></h2>
          <p style={{ color: 'var(--muted)', marginBottom: 24 }}>Something interrupted your payment. Your order is saved — please try again.</p>
          <Link to="/dashboard" className="btn btn-gold">Go to my orders</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="center-page">
      <div>
        <CheckCircle2 size={52} color="var(--gold)" style={{ margin: '0 auto 16px' }} />
        <span className="eyebrow" style={{ justifyContent: 'center' }}>Payment successful</span>
        <h2 className="h-section">Merci — it is <em>officially yours</em></h2>
        <p style={{ color: 'var(--muted)', marginBottom: 24 }}>
          {state.demo && 'Demo mode: no real charge was made. '}
          {state.kind === 'bespoke'
            ? 'The atelier has your payment and will begin cutting your piece.'
            : 'Your pieces are being pressed and packaged for dispatch.'}
        </p>
        <Link to="/dashboard" className="btn btn-gold">Track my order</Link>
      </div>
    </div>
  );
}
