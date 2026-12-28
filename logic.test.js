import { describe, it, expect } from 'vitest';
import { analyse, detectPII, maskPII, buildIndex, search, compose, render, forecast, evaluate, findDuplicates } from '../src/ai/index.js';
import { detectLanguage } from '../src/ai/text.js';
import { slaOf } from '../src/logic/sla.js';
import { route } from '../src/logic/routing.js';
import { slice, summarise } from '../src/logic/metrics.js';
import { DEFAULT_RULES, DEFAULT_SETTINGS } from '../src/data/defaults.js';
import { AGENTS } from '../src/data/people.js';
import { ARTICLES } from '../src/data/articles.js';
import { EVAL_SET } from '../src/data/evaluation.js';
import { TICKET_SEEDS } from '../src/data/tickets.js';
import { CATEGORIES } from '../src/data/reference.js';
import { hydrate } from '../src/store/store.js';
import { api } from '../src/services/api.js';
const H = 3600000;

describe('analysis', () => {
  it('detects English and German', () => { expect(detectLanguage('Wir können uns nicht anmelden').code).toBe('de'); expect(detectLanguage('We cannot log in').code).toBe('en'); });
  it('keeps confidence between 0 and 0.97', () => { for (const e of EVAL_SET) { const a = analyse(e.text); expect(a.confidence).toBeGreaterThan(0); expect(a.confidence).toBeLessThanOrEqual(0.97); } });
  it('returns evidence that really occurs in the text', () => { const text = 'Please refund the invoice'; for (const h of analyse(text).evidence) expect(text.slice(h.start, h.end)).toBe(h.text); });
  it('reports measured accuracy on held-out data, and it is not perfect', () => { const r = evaluate(EVAL_SET); expect(r.n).toBe(EVAL_SET.length); expect(r.accuracy).toBeGreaterThan(0.5); expect(r.accuracy).toBeLessThan(1); });
  it('finds the duplicate Talvera invoice ticket', () => { const ts = TICKET_SEEDS.map((s) => hydrate(s)); expect(findDuplicates(ts.find((t) => t.id === 'RA-4159'), ts, 55)[0].id).toBe('RA-4179'); });
});
describe('sensitive data', () => {
  it('finds and masks an IBAN', () => { const t = 'Konto DE89 3704 0044 0532 0130 00 bitte'; expect(detectPII(t)[0].kind).toBe('iban'); expect(maskPII(t)).toBe('Konto [IBAN hidden] bitte'); });
  it('ignores invoice numbers', () => expect(detectPII('Invoice HW-2026-1184')).toEqual([]));
});
describe('retrieval and drafting', () => {
  const ix = buildIndex(ARTICLES);
  it('ranks the SSO procedure first', () => expect(search(ix, 'invalid SAML signature after certificate rotation')[0].articleId).toBe('KB-120'));
  it('every citation points to an existing passage, for every category, tone and language', () => {
    for (const c of CATEGORIES) for (const tone of ['professional', 'warm', 'concise', 'formal']) { const d = compose({ category: c.id, text: 'x', tone, contact: 'Ada Berg', agentName: 'Mara' }); d.sources.forEach((s) => expect(ARTICLES.find((a) => a.id === s.articleId)?.sections[s.section]).toBeTruthy()); for (const l of ['en', 'de']) expect(render(d, l)).not.toMatch(/undefined|\{name\}/); }
  });
  it('refuses to send without approval', async () => { await expect(api.send({ text: 'hi' })).rejects.toThrow(/approval/); });
});
describe('service levels', () => {
  const base = { priority: 'high', status: 'open', createdAt: 0, firstResponseAt: H, pausedMs: 0 };
  it('moves from on track to at risk to breached', () => { const p = DEFAULT_SETTINGS.sla; expect(slaOf(base, p, 2 * H).state).toBe('ok'); expect(slaOf(base, p, 20 * H).state).toBe('risk'); expect(slaOf(base, p, 25 * H).state).toBe('breached'); });
  it('does not count paused time', () => expect(slaOf({ ...base, pausedMs: 5 * H }, DEFAULT_SETTINGS.sla, 25 * H).state).toBe('risk'));
});
describe('routing', () => {
  const run = (id, rules = DEFAULT_RULES) => { const ts = TICKET_SEEDS.map((s) => hydrate(s)), t = ts.find((x) => x.id === id); const ai = analyse([t.subject, ...t.messages.filter((m) => m.by === 'c').map((m) => m.text)].join('\n')); return route(t, ai, { rules, tickets: ts, agents: AGENTS }); };
  it('sends a cancellation that mentions price to Customer Success', () => { const r = run('RA-4178'); expect(r.dept).toBe('success'); expect(AGENTS.find((a) => a.id === r.agent).langs).toContain('de'); });
  it('never picks an offline agent when others are free', () => expect(AGENTS.find((a) => a.id === run('RA-4169').agent).online).toBe(true));
  it('falls back to the category department without rules', () => expect(run('RA-4180', []).dept).toBe('reliability'));
});
describe('metrics', () => {
  it('department figures add up to the total', () => { const all = slice({ days: 30 }).length; const sum = ['technical', 'billing', 'access', 'success', 'reliability'].reduce((a, d) => a + slice({ days: 30, dept: d }).length, 0); expect(sum).toBe(all); });
  it('summaries stay in range', () => { const s = summarise(slice({ days: 90 }), DEFAULT_SETTINGS.savings); expect(s.sla).toBeLessThanOrEqual(1); expect(s.csat).toBeLessThanOrEqual(5); });
  it('forecast bands contain the estimate', () => { const f = forecast(Array.from({ length: 56 }, (_, i) => 40 + (i % 7) * 3), 7); f.points.forEach((p) => { expect(p.lo).toBeLessThanOrEqual(p.y); expect(p.hi).toBeGreaterThanOrEqual(p.y); }); });
});
