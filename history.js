/**
 * Synthetic history: about 180 days of closed tickets, produced by a seeded generator so every
 * visitor sees the same numbers. All dashboard and analytics figures are aggregated from these rows.
 */
import { AGENTS } from './people.js';

export const HISTORY_DAYS = 180;
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = (r, pairs) => { let x = r() * pairs.reduce((a, p) => a + p[1], 0); for (const [v, w] of pairs) if ((x -= w) <= 0) return v; return pairs[0][0]; };

const MIX = [['technical', 21], ['howto', 15], ['billing', 14], ['refund', 8], ['access', 19], ['privacy', 3], ['cancellation', 6], ['complaint', 5], ['praise', 3], ['outage', 6]];
const DEPT_OF = { technical: 'technical', howto: 'technical', billing: 'billing', refund: 'billing', access: 'access', privacy: 'access', cancellation: 'success', complaint: 'success', praise: 'success', outage: 'reliability' };
/** base resolution hours, negative share, base first response minutes */
const PROFILE = { technical: [13, .33, 52], howto: [5, .06, 44], billing: [17, .46, 63], refund: [15, .38, 58], access: [5.5, .31, 31], privacy: [32, .08, 72], cancellation: [22, .44, 66], complaint: [27, .86, 41], praise: [2, .0, 80], outage: [6.5, .72, 14] };
export const CAUSES = {
  technical: [['Connector update', 34], ['Rate limits', 24], ['Import size limits', 20], ['Search index', 22]],
  howto: [['Unclear documentation', 58], ['Missing in-app guidance', 42]],
  billing: [['Seat count not synced', 46], ['Duplicate payment', 26], ['Tax settings', 28]],
  refund: [['Accidental purchase', 38], ['Missed availability', 34], ['Cancelled service', 28]],
  access: [['Missing role', 36], ['SSO certificate', 24], ['Two-factor device change', 40]],
  privacy: [['Employee offboarding', 70], ['Consent change', 30]],
  cancellation: [['Price increase', 45], ['Low usage', 35], ['Slow support', 20]],
  complaint: [['Repeated disruption', 48], ['Slow support', 34], ['Unresolved billing error', 18]],
  praise: [['Fast help', 100]],
  outage: [['Scheduler overload', 42], ['Deployment error', 33], ['Provider failure', 25]],
};
const HOURS = [1, 1, 1, 1, 1, 2, 5, 14, 27, 34, 33, 28, 21, 26, 30, 28, 23, 17, 11, 7, 5, 4, 3, 2];
const TARGET = { critical: 8, high: 24, medium: 48, low: 96 };

function generate() {
  const r = rng(20261117);
  const rows = [];
  const byDept = {};
  AGENTS.forEach((a) => (byDept[a.dept] ||= []).push(a));
  // The demo clock starts on a Tuesday, so day offset d (1 = yesterday) falls on weekday (2 - d) mod 7.
  for (let d = HISTORY_DAYS; d >= 1; d--) {
    const wd = (((2 - d) % 7) + 7) % 7;
    const progress = 1 - d / HISTORY_DAYS;
    const surge = d === 27 || d === 28 ? 1.55 : d === 61 ? 1.4 : 1;
    const base = (wd === 0 ? 13 : wd === 6 ? 16 : wd === 1 ? 61 : 52) * (0.86 + progress * 0.26) * surge;
    const count = Math.round(base * (0.9 + r() * 0.2));
    for (let i = 0; i < count; i++) {
      const mix = surge > 1 ? MIX.map(([k, w]) => [k, k === 'outage' ? 34 : k === 'complaint' ? 11 : w]) : MIX;
      const cat = pick(r, mix);
      const dept = DEPT_OF[cat];
      const [baseRes, neg, baseFrt] = PROFILE[cat];
      const priority = cat === 'outage' ? pick(r, [['critical', 5], ['high', 5]]) : cat === 'complaint' ? pick(r, [['high', 7], ['medium', 3]]) : pick(r, [['critical', .4], ['high', 2.2], ['medium', 5], ['low', 2.4]]);
      const channel = pick(r, cat === 'outage' ? [['phone', 4], ['portal', 3], ['email', 2], ['chat', 2]] : [['email', 42], ['chat', 27], ['portal', 24], ['phone', 7]]);
      const gain = 1 - progress * 0.24;
      const chan = { email: 1.25, chat: .42, portal: 1.1, phone: .35 }[channel];
      const pf = { critical: .4, high: .7, medium: 1, low: 1.35 }[priority];
      const skew = Math.exp((r() + r() + r() - 1.5) * 1.05);
      const frt = Math.max(1, baseFrt * chan * pf * gain * skew);
      const res = Math.max(.2, baseRes * (0.6 + pf * .5) * gain * Math.exp((r() + r() + r() - 1.5) * 1.15));
      const sla = res <= TARGET[priority] && frt <= { critical: 30, high: 90, medium: 240, low: 480 }[priority];
      const x = r();
      const sentiment = x < neg * (1.08 - progress * .16) ? 'negative' : r() < .3 || cat === 'praise' ? 'positive' : 'neutral';
      const csatBase = { positive: 4.75, neutral: 4.25, negative: 3.25 }[sentiment] + (sla ? .15 : -.7);
      const csat = r() < .46 ? Math.max(1, Math.min(5, Math.round(csatBase + (r() - .5) * 1.7))) : null;
      const escalated = r() < ({ outage: .3, complaint: .34, cancellation: .13, privacy: .06, billing: .08, refund: .06, technical: .07, access: .05 }[cat] ?? .01) * (sla ? .85 : 2);
      const team = byDept[dept];
      const suggested = r() < .83;
      const y = r(), acc = .5 + progress * .16;
      rows.push({
        d, wd, hour: pick(r, HOURS.map((w, h) => [h, w])), cat, dept, priority, channel, lang: r() < .34 ? 'de' : 'en', sentiment,
        frt, res, sla, csat, escalated, agent: team[Math.floor(r() * team.length)].id, cause: pick(r, CAUSES[cat]),
        ai: suggested ? (y < acc ? 'accepted' : y < acc + .25 ? 'edited' : 'rejected') : null,
        corrected: r() < .125 - progress * .055, confidence: Math.min(.98, .62 + r() * .36),
      });
    }
  }
  return rows;
}
export const HISTORY = generate();
