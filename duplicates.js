import { terms } from './text.js';
import { customerText } from './classify.js';
const cache = new Map();
const vec = (t) => { const s = customerText(t); if (!cache.has(s)) cache.set(s, new Set(terms(s))); return cache.get(s); };
/** Compares word overlap; the same customer and a shared reference number (invoice, event) add weight. */
export function findDuplicates(ticket, tickets, threshold = 45) {
  const a = vec(ticket);
  const refs = (t) => new Set(customerText(t).match(/\b[A-Z]{2}-\d{4}-\d{3,}\b/g) || []);
  const ra = refs(ticket);
  return tickets.filter((t) => t.id !== ticket.id && !t.mergedInto && t.status !== 'resolved').map((t) => {
    const b = vec(t); let n = 0; a.forEach((x) => b.has(x) && n++);
    const overlap = n / Math.min(a.size, b.size);
    const same = t.customer === ticket.customer, ref = [...refs(t)].some((x) => ra.has(x));
    const reasons = [`${n} shared terms`]; if (same) reasons.push('same customer'); if (ref) reasons.push('same invoice number');
    return { id: t.id, score: Math.round(Math.min(0.97, overlap * 0.78 + (same ? 0.16 : 0) + (ref ? 0.2 : 0)) * 100), reasons };
  }).filter((d) => d.score >= threshold).sort((x, y) => y.score - x.score).slice(0, 3);
}
