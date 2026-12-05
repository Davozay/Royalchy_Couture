export const naira = (n) =>
  '₦' + Number(n || 0).toLocaleString('en-NG');

export const shortId = (id) => String(id || '').slice(-6).toUpperCase();

export const ORDER_STATUSES = [
  'pending',
  'paid',
  'tailoring',
  'ready',
  'shipped',
  'delivered',
  'cancelled',
];

export const BESPOKE_STATUSES = [
  'requested',
  'quoted',
  'paid',
  'in-progress',
  'fitting',
  'ready',
  'delivered',
  'cancelled',
];
