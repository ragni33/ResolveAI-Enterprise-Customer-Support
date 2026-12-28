import { useSyncExternalStore } from 'react';
import { TICKET_SEEDS, INCOMING_SEEDS } from '../data/tickets.js';
import { INCIDENT_SEEDS } from '../data/incidents.js';
import { ARTICLES } from '../data/articles.js';
import { DEFAULT_RULES, DEFAULT_SETTINGS } from '../data/defaults.js';
import { AGENTS, CUSTOMER } from '../data/people.js';
import { CATEGORY } from '../data/reference.js';
import { analyse, customerText } from '../ai/index.js';
import { now, ago, EPOCH, setClock, HOUR, MIN } from '../services/clock.js';
import * as persistence from '../services/persistence.js';
import { setLocale } from '../logic/format.js';

export function hydrate(seed, base = EPOCH) {
  const messages = seed.msgs.map((m, i) => ({ id: `${seed.id}-${i}`, by: m.by, agent: m.agent, text: m.text, en: m.en, at: base - m.ago * MIN, files: (seed.files || []).filter((f) => f.at === i) }));
  const reply = messages.find((m) => m.by === 'a');
  const t = {
    id: seed.id, customer: seed.customer, contact: seed.contact, channel: seed.channel, subject: seed.subject, priority: seed.priority, status: seed.status, agent: seed.agent,
    messages, createdAt: messages[0].at, updatedAt: messages[messages.length - 1].at, firstResponseAt: reply?.at ?? null, resolvedAt: seed.resolvedAgo ? base - seed.resolvedAgo * MIN : null,
    corrections: {}, escalation: seed.status === 'escalated' ? { at: messages[0].at + 6 * MIN, reason: 'Enterprise customer with critical impact', by: 'sunniva' } : null, pausedAt: null, pausedMs: 0, csat: seed.csat ?? null, incident: null,
  };
  if (t.status === 'waiting') t.pausedAt = reply?.at ?? null;
  const dept = AGENTS.find((a) => a.id === t.agent)?.dept;
  t.dept = dept || CATEGORY[analyse(customerText(t)).category].dept;
  return t;
}
function initial() {
  const tickets = TICKET_SEEDS.map((s) => hydrate(s));
  INCIDENT_SEEDS.forEach((i) => i.tickets.forEach((id) => { const t = tickets.find((x) => x.id === id); if (t) t.incident = i.id; }));
  const h = (min, ticket, title, detail, kind = 'rule') => ({ id: `h${min}`, at: ago(min), ticket, title, detail, kind });
  const log = (min, actor, area, action, target) => ({ id: `l${min}`, at: ago(min), actor, area, action, target });
  return {
    tickets, incidents: INCIDENT_SEEDS.map((i) => ({ ...i, startedAt: ago(i.startedAgo), resolvedAt: i.resolvedAgo ? ago(i.resolvedAgo) : null, updates: i.updates.map(([m, who, text]) => ({ at: ago(m), who, text })) })),
    articles: ARTICLES, rules: DEFAULT_RULES, settings: DEFAULT_SETTINGS, agents: AGENTS, incoming: 0,
    drafts: {}, reviewed: {},
    routingLog: [h(194, 'RA-4182', 'Assigned to Sunniva Dahl', 'Outage rule, senior agent for VIP customer'), h(170, 'RA-4181', 'Assigned to Emre Kaplan', 'Outage rule, speaks German'), h(1319, 'RA-4178', 'Assigned to Benedikt Hauer', 'Matched on price mention before rule R3 existed'), h(418, 'RA-4174', 'Assigned to Mara Lindqvist', 'Complaint rule, senior success manager'), h(87, 'RA-4177', 'Assigned to Tomasz Wilk', 'VIP customer, SSO skill'), h(326, 'RA-4162', 'Assigned to Lukas Ammann', 'Manual override by Mara Lindqvist: Jonas was at capacity', 'manual')],
    feedback: [
      { id: 'f1', at: ago(1288), ticket: 'RA-4178', field: 'Category', from: 'billing', to: 'cancellation', by: 'benedikt', note: 'Price increase is the reason, but the request is a cancellation.' },
      { id: 'f2', at: ago(2395), ticket: 'RA-4163', field: 'Category', from: 'cancellation', to: 'refund', by: 'celia', note: '“Cancelled” refers to a training session.' },
      { id: 'f3', at: ago(1009), ticket: 'RA-4166', field: 'Draft', from: 'suggested', to: 'edited', by: 'benedikt', note: 'Added a reminder not to send bank details by email.' },
    ],
    audit: [log(48, 'emre', 'Incident', 'Posted an update', 'INC-218'), log(76, 'tomasz', 'Response', 'Approved and sent a response', 'RA-4177'), log(96, 'sunniva', 'Incident', 'Set the cause', 'INC-218'), log(188, 'sunniva', 'Response', 'Approved and sent a response', 'RA-4182'), log(195, 'sunniva', 'Incident', 'Declared severity 1', 'INC-218'), log(330, 'mara', 'Response', 'Approved and sent a response', 'RA-4174'), log(1009, 'benedikt', 'Response', 'Edited an AI draft, then approved and sent it', 'RA-4166'), log(1288, 'benedikt', 'Classification', 'Corrected category from Billing dispute to Subscription cancellation', 'RA-4178'), log(1440, 'mara', 'Settings', 'Raised the auto-routing threshold from 75% to 80%', 'AI thresholds')],
    notifications: [
      { id: 'n1', at: ago(41), title: 'Matthias Kern asks for a recovery time', body: 'Critical ticket with a VIP customer', to: ['inbox', 'RA-4181'], read: false, tone: 'critical' },
      { id: 'n2', at: ago(48), title: 'INC-218: rollback started in EU', body: 'Update by Emre Kaplan', to: ['sla', 'INC-218'], read: false, tone: 'info' },
      { id: 'n3', at: ago(52), title: 'Curtis Beaumont replied', body: 'Wants the report before Thursday\u2019s call', to: ['inbox', 'RA-4174'], read: true, tone: 'info' },
    ],
    user: { id: 'mara', role: 'lead' },
  };
}

let state, ui, listeners = new Set(), timer;
export function boot({ route = ['command'], persist = true, embedded = false, theme } = {}) {
  persistence.setPersistence(persist);
  const saved = persistence.load();
  state = saved?.state?.tickets ? { ...initial(), ...saved.state } : initial();
  if (saved?.clock) setClock(saved.clock);
  if (theme) state = { ...state, settings: { ...state.settings, demo: { ...state.settings.demo, theme } } };
  setLocale(state.settings.language.locale);
  ui = { route, embedded, toasts: [], palette: false, inbox: { q: '', view: 'open', sort: 'deadline', f: {}, checked: [] } };
}
export const get = () => state;
export const getUi = () => ui;
const emit = () => listeners.forEach((l) => l());
export function set(patch) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  clearTimeout(timer); timer = setTimeout(() => persistence.save({ state, clock: now() }), 300);
  emit();
}
export function setUi(patch) { ui = { ...ui, ...(typeof patch === 'function' ? patch(ui) : patch) }; emit(); }
export function reset() { persistence.clear(); setClock(EPOCH); state = initial(); setLocale(state.settings.language.locale); analysisCache.clear(); emit(); }
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
export const useStore = (sel = (s) => s) => useSyncExternalStore(subscribe, () => sel(state));
export const useUi = (sel = (u) => u) => useSyncExternalStore(subscribe, () => sel(ui));

const analysisCache = new Map();
/** Classification of a ticket, with human corrections applied on top. */
export function aiOf(t) {
  const last = t.messages[t.messages.length - 1];
  const waiting = last.by === 'c' && last.at < EPOCH - 2 * HOUR;
  const key = `${t.id}|${t.messages.length}|${waiting}|${t.corrections.category || ''}|${t.corrections.sentiment || ''}|${t.corrections.language || ''}`;
  if (!analysisCache.has(key)) {
    const raw = analyse(customerText(t), { vip: CUSTOMER[t.customer].vip, waitingHours: waiting ? 3 : 0 });
    const c = t.corrections;
    analysisCache.set(key, { ...raw, raw, category: c.category || raw.category, intent: CATEGORY[c.category || raw.category].intent, department: CATEGORY[c.category || raw.category].dept, sentiment: c.sentiment ? { ...raw.sentiment, label: c.sentiment } : raw.sentiment, language: c.language ? { code: c.language, confidence: 1 } : raw.language, corrected: Object.keys(c).length > 0 });
  }
  return analysisCache.get(key);
}
export const isLow = (t, s = state) => { const a = aiOf(t); return !a.corrected && !s.reviewed[t.id] && a.confidence * 100 < s.settings.ai.lowConfidence; };
export const can = (perm, s = state) => !!s.settings.roles[s.user.role]?.[perm];
export { INCOMING_SEEDS };
