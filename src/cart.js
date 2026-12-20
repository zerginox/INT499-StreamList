import list from './data.js';

export const products = list.map(item => ({
  ...item,
  isPlan: item.service.endsWith('Subscription'),
  cents: Math.round(item.price * 100),
}));
const byId = new Map(products.map(item => [item.id, item]));
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const money = cents => currency.format(cents / 100);
export let cartKey = 'eztechmovie.cart.v1';
export function scopeCart(user) { cartKey = 'eztechmovie.cart.v1.' + user; }

export function restoreCart(raw) {
  if (!raw) return [];
  let saved;
  try { saved = JSON.parse(raw); } catch { return []; }
  if (!Array.isArray(saved)) return [];
  const rows = [];
  for (const row of saved) {
    const product = byId.get(row?.id);
    if (!product || !Number.isSafeInteger(row.quantity) || row.quantity < 1) continue;
    if (rows.some(line => line.id === row.id)) continue;
    if (product.isPlan && rows.some(line => byId.get(line.id).isPlan)) continue;
    rows.push({ id: row.id, quantity: Math.min(row.quantity, product.isPlan ? 1 : product.amount) });
  }
  return rows;
}

export function changeCart(rows, id, action) {
  const product = byId.get(id);
  const line = rows.find(item => item.id === id);
  if (!product) return { rows };
  if (action === 'remove') return { rows: rows.filter(item => item.id !== id), message: product.service + ' removed.' };
  if (action === 'add' && product.isPlan && rows.some(item => byId.get(item.id).isPlan)) {
    return { rows, warning: 'Your cart already has a subscription. Remove it in Cart before adding another plan.' };
  }
  const current = line?.quantity ?? 0;
  const quantity = current + (action === 'add' ? 1 : -1);
  if (quantity < 1 || (product.isPlan && quantity !== 1)) return { rows };
  if (quantity > product.amount) return { rows, warning: 'All available units of this item are already in your cart.' };
  const next = line ? rows.map(item => item.id === id ? { id, quantity } : item) : [...rows, { id, quantity }];
  const message = action === 'add' ? product.service + ' added.' : product.service + ' quantity updated.';
  return { rows: next, message };
}

export function summarizeCart(rows) {
  const lines = rows.map(row => ({ ...byId.get(row.id), quantity: row.quantity }));
  return {
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    total: lines.reduce((sum, line) => sum + line.quantity * line.cents, 0),
  };
}
