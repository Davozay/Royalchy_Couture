const PAYSTACK_API = 'https://api.paystack.co';

export const paystackEnabled = () => Boolean(process.env.PAYSTACK_SECRET_KEY);

async function paystackFetch(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${PAYSTACK_API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok || !data.status) {
    throw new Error(data.message || 'Paystack request failed');
  }
  return data.data;
}

export function initializePayment({ email, amountNaira, reference, metadata }) {
  return paystackFetch('/transaction/initialize', {
    method: 'POST',
    body: {
      email,
      amount: Math.round(amountNaira * 100), // kobo
      reference,
      callback_url: `${(process.env.CLIENT_URL || 'http://localhost:5000').split(',')[0]}/payment/callback`,
      metadata,
    },
  });
}

export function verifyPayment(reference) {
  return paystackFetch(`/transaction/verify/${encodeURIComponent(reference)}`);
}
