import { HISTORY } from '../data/history.js';
const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
export const median = (xs) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export const quantile = (xs, q) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };
export const groupBy = (xs, k) => xs.reduce((m, x) => ((m[k(x)] ||= []).push(x), m), {});

/** @param {{days:number, offset?:number, dept?:string, channel?:string, lang?:string}} f */
export function slice({ days, offset = 0, dept, channel, lang }) {
  return HISTORY.filter((r) => r.d > offset && r.d <= offset + days && (!dept || r.dept === dept) && (!channel || r.channel === channel) && (!lang || r.lang === lang));
}
export function summarise(rows, savings) {
  const rated = rows.filter((r) => r.csat), sug = rows.filter((r) => r.ai), used = sug.filter((r) => r.ai !== 'rejected');
  const share = (p) => (rows.length ? rows.filter(p).length / rows.length : null);
  return {
    count: rows.length, frt: median(rows.map((r) => r.frt)), res: median(rows.map((r) => r.res)), sla: share((r) => r.sla), csat: avg(rated.map((r) => r.csat)), rated: rated.length,
    escalation: share((r) => r.escalated), corrected: share((r) => r.corrected), acceptance: sug.length ? used.length / sug.length : null, unedited: sug.length ? sug.filter((r) => r.ai === 'accepted').length / sug.length : null, suggestions: sug.length, used: used.length,
    negative: share((r) => r.sentiment === 'negative'), hoursSaved: savings ? (rows.length * (savings.classify + savings.route) + used.length * savings.draft) / 60 : null,
  };
}
/** Daily or weekly buckets, oldest first. */
export function buckets(rows, days, size = 1) {
  const n = Math.floor(days / size);
  const out = Array.from({ length: n }, (_, i) => ({ from: days - i * size, to: days - (i + 1) * size + 1, rows: [] }));
  for (const r of rows) { const i = Math.floor((days - r.d) / size); if (out[i]) out[i].rows.push(r); }
  return out;
}
