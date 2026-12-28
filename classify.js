import { CATEGORIES, CATEGORY } from '../data/reference.js';
import { CATEGORY_LEXICON, POSITIVE, NEGATIVE, URGENT, FRUSTRATED, TOPICS } from './lexicon.js';
import { detectLanguage } from './text.js';

const cache = new Map();
const rx = (p) => { let r = cache.get(p); if (!r) cache.set(p, (r = new RegExp(p, 'giu'))); r.lastIndex = 0; return r; };
/** All lexicon hits in a text, with positions so the interface can highlight them. */
export function hits(text, lexicon) {
  const out = [];
  for (const [p, w] of lexicon) for (const m of text.matchAll(rx(p))) out.push({ text: m[0], start: m.index, end: m.index + m[0].length, weight: w });
  return out;
}
const total = (hs) => { const seen = {}; let s = 0; for (const h of hs) { const k = h.text.toLowerCase(); seen[k] = (seen[k] || 0) + 1; s += h.weight / seen[k] ** 1.5; } return s; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const uniq = (hs) => [...new Map(hs.map((h) => [h.text.toLowerCase(), h])).values()].sort((a, b) => b.weight - a.weight);

/**
 * Simulated NLP pipeline: transparent lexicon rules instead of a trained model.
 * @param {string} text customer text, subject first
 * @param {{vip?:boolean, waitingHours?:number}} [context]
 */
export function analyse(text, context = {}) {
  const language = detectLanguage(text);

  const scored = CATEGORIES.map(({ id }) => { const h = hits(text, CATEGORY_LEXICON[id]); return { id, score: total(h), hits: h }; }).sort((a, b) => b.score - a.score);
  const exp = scored.map((s) => Math.exp(s.score / 1.7));
  const sum = exp.reduce((a, b) => a + b, 0) + 1.5;
  const ranked = scored.map((s, i) => ({ id: s.id, confidence: clamp(exp[i] / sum, 0.02, 0.97), evidence: uniq(s.hits) }));
  const top = scored[0].score > 0 ? ranked[0] : { id: 'howto', confidence: 0.21, evidence: [] };

  const pos = hits(text, POSITIVE), neg = hits(text, NEGATIVE);
  const p = total(pos), q = total(neg);
  const score = clamp((p - q) / (p + q + 1.1), -1, 1);
  const sentiment = { label: score > 0.22 ? 'positive' : score < -0.24 ? 'negative' : 'neutral', score, positive: uniq(pos), negative: uniq(neg) };

  const urg = uniq(hits(text, URGENT));
  const factors = urg.map((h) => ({ label: `“${h.text}”`, value: h.weight }));
  if (top.id === 'outage') factors.push({ label: 'Service interruption', value: 18 });
  if (context.vip) factors.push({ label: 'VIP account', value: 8 });
  const urgency = clamp(Math.round(12 + factors.reduce((a, f) => a + f.value, 0)), 5, 99);

  const fr = uniq(hits(text, FRUSTRATED));
  const frFactors = fr.map((h) => ({ label: `“${h.text}”`, value: h.weight }));
  if (context.waitingHours > 2) frFactors.push({ label: 'Waiting for more than 2 hours', value: 10 });
  if (sentiment.label === 'positive') frFactors.push({ label: 'Positive tone', value: -25 });
  const frustration = clamp(Math.round(6 + Math.max(0, -score) * 20 + frFactors.reduce((a, f) => a + f.value, 0)), 1, 98);

  const topics = TOPICS.map(([name, pat]) => ({ name, count: [...text.matchAll(rx(pat))].length })).filter((x) => x.count).sort((a, b) => b.count - a.count).slice(0, 5);
  const priority = urgency >= 72 ? 'critical' : urgency >= 42 ? 'high' : urgency >= 22 ? 'medium' : 'low';

  return { category: top.id, confidence: top.confidence, evidence: top.evidence, alternatives: ranked.filter((r) => r.id !== top.id && r.evidence.length).slice(0, 3), intent: CATEGORY[top.id].intent, language, sentiment, urgency, urgencyFactors: factors, frustration, frustrationFactors: frFactors, topics, priority, department: CATEGORY[top.id].dept };
}
export const customerText = (t) => [t.subject, ...t.messages.filter((m) => m.by === 'c').map((m) => m.text)].join('\n');
