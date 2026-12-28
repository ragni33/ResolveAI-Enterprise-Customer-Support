import { get, set, setUi, getUi, hydrate, aiOf, can, INCOMING_SEEDS } from './store.js';
import { AGENT, CUSTOMER } from '../data/people.js';
import { CATEGORY, DEPT, PRIORITY, STATUS, SENTIMENTS, LANGUAGES } from '../data/reference.js';
import { now } from '../services/clock.js';
import { route } from '../logic/routing.js';
import { slaOf } from '../logic/sla.js';
import { setLocale } from '../logic/format.js';
import { findDuplicates } from '../ai/index.js';

let seq = 0;
const uid = (p) => `${p}${now().toString(36)}${(seq++).toString(36)}`;
const me = () => get().user.id;
const names = (ids) => (ids.length === 1 ? ids[0] : `${ids.length} tickets`);

export const go = (...route) => { setUi({ route, palette: false }); if (!getUi().embedded) window.location.hash = `/${route.filter(Boolean).join('/')}`; };
export function toast(text, tone = 'ok', undo) { const id = uid('t'); setUi((u) => ({ toasts: [...u.toasts.slice(-2), { id, text, tone, undo }] })); setTimeout(() => dismissToast(id), undo ? 7000 : 4200); }
export const dismissToast = (id) => setUi((u) => ({ toasts: u.toasts.filter((t) => t.id !== id) }));
export const log = (area, action, target, actor = me()) => set((s) => ({ audit: [{ id: uid('l'), at: now(), actor, area, action, target }, ...s.audit] }));
export const notify = (n) => set((s) => ({ notifications: [{ id: uid('n'), at: now(), read: false, tone: 'info', ...n }, ...s.notifications].slice(0, 40) }));
export const readNotifications = (id) => set((s) => ({ notifications: s.notifications.map((n) => (!id || n.id === id ? { ...n, read: true } : n)) }));
/** Role check used by every write action. */
export function allow(perm) { if (can(perm)) return true; toast('Your role does not include this action. Switch role in the profile menu.', 'error'); return false; }

const edit = (ids, fn) => set((s) => ({ tickets: s.tickets.map((t) => (ids.includes(t.id) ? { ...t, ...fn(t), updatedAt: now() } : t)) }));
const routeLog = (ticket, title, detail, kind = 'manual') => set((s) => ({ routingLog: [{ id: uid('h'), at: now(), ticket, title, detail, kind }, ...s.routingLog] }));
const unpause = (t) => (t.pausedAt ? { pausedAt: null, pausedMs: (t.pausedMs || 0) + now() - t.pausedAt } : {});
const withUndo = (label, fn) => { const before = get().tickets; fn(); toast(label, 'ok', () => { set({ tickets: before }); log('Ticket', `Undid: ${label}`, 'Workspace'); }); };

export function assign(ids, agent, reason) {
  if (!allow('assign')) return;
  const a = AGENT[agent];
  withUndo(a ? `${names(ids)} assigned to ${a.name}` : `${names(ids)} unassigned`, () => {
    edit(ids, (t) => ({ agent: agent || null, dept: a ? a.dept : t.dept, status: a && t.status === 'new' ? 'open' : t.status }));
    ids.forEach((id) => { log('Routing', a ? `Assigned to ${a.name}` : 'Removed the assignment', id); routeLog(id, a ? `Assigned to ${a.name}` : 'Unassigned', reason || `Manual change by ${AGENT[me()].name}`); });
  });
}
export function setDept(id, dept) { if (!allow('assign')) return; edit([id], (t) => ({ dept, agent: AGENT[t.agent]?.dept === dept ? t.agent : null })); log('Routing', `Moved to ${DEPT[dept].name}`, id); routeLog(id, `Moved to ${DEPT[dept].name}`, `Manual change by ${AGENT[me()].name}`); toast(`${id} moved to ${DEPT[dept].name}`); }
export function setStatus(ids, status) {
  if (!allow('assign')) return;
  withUndo(`${names(ids)} set to ${STATUS[status].name}`, () => {
    edit(ids, (t) => ({ status, ...(status === 'waiting' ? { pausedAt: t.pausedAt || now() } : unpause(t)), resolvedAt: status === 'resolved' ? now() : null, ...(status !== 'escalated' && t.escalation ? { escalation: status === 'resolved' ? t.escalation : null } : status === 'escalated' && !t.escalation ? { escalation: { at: now(), by: me(), reason: 'Set by an agent' } } : {}) }));
    ids.forEach((id) => log('Ticket', `Status set to ${STATUS[status].name}`, id));
  });
}
export function setPriority(ids, priority) { if (!allow('assign')) return; withUndo(`${names(ids)} set to ${PRIORITY[priority].name.toLowerCase()} priority`, () => { edit(ids, () => ({ priority })); ids.forEach((id) => log('Ticket', `Priority set to ${PRIORITY[priority].name}`, id)); }); }
export function escalate(ids, reason, to) {
  if (!allow('escalate')) return;
  const target = to ? AGENT[to] : null;
  edit(ids, (t) => ({ status: 'escalated', ...unpause(t), resolvedAt: null, escalation: { at: now(), by: me(), reason }, ...(target ? { agent: to, dept: target.dept } : {}) }));
  ids.forEach((id) => { log('Escalation', `Escalated${target ? ` to ${target.name}` : ''}: ${reason}`, id); routeLog(id, `Escalated${target ? ` to ${target.name}` : ''}`, reason, 'escalation'); });
  notify({ title: `${names(ids)} escalated`, body: reason, to: ['inbox', ids[0]], tone: 'critical' });
  const i = get().settings.integrations;
  toast(`${names(ids)} escalated${i.slack.state === 'simulated' ? '. Simulated message to Slack' : ''}`);
}
export function addNote(id, text) { if (!allow('assign')) return; edit([id], (t) => ({ messages: [...t.messages, { id: uid('m'), by: 'n', agent: me(), text, at: now(), files: [] }] })); log('Ticket', 'Added an internal note', id); toast('Internal note added'); }

/** Stores an approved response. `approval` records who approved it and whether an AI draft was used. */
export function recordReply(id, text, approval) {
  edit([id], (t) => ({ messages: [...t.messages, { id: uid('m'), by: 'a', agent: me(), text, at: now(), files: [], ai: approval.ai, sources: approval.sources }], firstResponseAt: t.firstResponseAt ?? now(), status: 'waiting', pausedAt: now(), agent: t.agent || me(), escalation: t.escalation }));
  const how = approval.ai === 'accepted' ? 'Approved an AI draft without changes and sent it' : approval.ai === 'edited' ? 'Edited an AI draft, then approved and sent it' : 'Wrote, approved and sent a response';
  log('Response', how, id);
  if (approval.ai) set((s) => ({ feedback: [{ id: uid('f'), at: now(), ticket: id, field: 'Draft', from: 'suggested', to: approval.ai, by: me(), note: '' }, ...s.feedback] }));
  set((s) => { const drafts = { ...s.drafts }; delete drafts[id]; return { drafts }; });
  toast(`Response sent to ${get().tickets.find((t) => t.id === id).contact} (simulated)`);
}
export function rejectDraft(id, reason) { set((s) => { const drafts = { ...s.drafts }; delete drafts[id]; return { drafts, feedback: [{ id: uid('f'), at: now(), ticket: id, field: 'Draft', from: 'suggested', to: 'rejected', by: me(), note: reason }, ...s.feedback] }; }); log('Response', `Rejected an AI draft: ${reason}`, id); toast('Draft discarded and feedback saved'); }
export const saveDraft = (id, draft) => set((s) => ({ drafts: { ...s.drafts, [id]: { ...s.drafts[id], ...draft } } }));

const label = { category: (v) => CATEGORY[v].name, sentiment: (v) => SENTIMENTS.find((x) => x.id === v).name, language: (v) => LANGUAGES[v] };
export function correct(id, changes, note) {
  if (!allow('correct')) return false;
  const t = get().tickets.find((x) => x.id === id), ai = aiOf(t), before = { category: ai.category, sentiment: ai.sentiment.label, language: ai.language.code };
  const real = Object.entries(changes).filter(([k, v]) => v && v !== before[k]);
  if (!real.length) { toast('Nothing was changed', 'info'); return false; }
  edit([id], (x) => ({ corrections: { ...x.corrections, ...Object.fromEntries(real) }, ...(changes.category && changes.category !== before.category && !x.agent ? { dept: CATEGORY[changes.category].dept } : {}) }));
  set((s) => ({ feedback: [...real.map(([k, v]) => ({ id: uid('f'), at: now(), ticket: id, field: k[0].toUpperCase() + k.slice(1), from: before[k], to: v, by: me(), note })), ...s.feedback] }));
  real.forEach(([k, v]) => log('Classification', `Corrected ${k} from ${label[k](before[k])} to ${label[k](v)}`, id));
  toast('Correction saved as feedback'); return true;
}
export function confirmClassification(id) { if (!allow('correct')) return; set((s) => ({ reviewed: { ...s.reviewed, [id]: true }, feedback: [{ id: uid('f'), at: now(), ticket: id, field: 'Category', from: aiOf(s.tickets.find((t) => t.id === id)).category, to: 'confirmed', by: me(), note: '' }, ...s.feedback] })); log('Classification', 'Confirmed the AI classification', id); toast(`Classification of ${id} confirmed`); }
export function merge(id, into) {
  if (!allow('assign')) return;
  withUndo(`${id} merged into ${into}`, () => {
    const src = get().tickets.find((t) => t.id === id);
    edit([id], (t) => ({ mergedInto: into, status: 'resolved', resolvedAt: now(), pausedAt: null, messages: [...t.messages, { id: uid('m'), by: 's', text: `Merged into ${into}`, at: now(), files: [] }] }));
    edit([into], (t) => ({ messages: [...t.messages, { id: uid('m'), by: 's', text: `${id} (${src.subject}) was merged into this ticket`, at: now(), files: [] }] }));
    log('Ticket', `Merged into ${into}`, id);
  });
}

/** Applies the routing engine to one ticket. */
export function autoRoute(id, { silent } = {}) {
  if (!silent && !allow('assign')) return null;
  const s = get(), t = s.tickets.find((x) => x.id === id), ai = aiOf(t);
  const r = route(t, ai, { rules: s.rules, tickets: s.tickets, agents: s.agents });
  edit([id], (x) => ({ dept: r.dept, agent: r.agent, priority: r.priority, status: x.status === 'new' ? 'open' : x.status }));
  const why = [r.fired.map((f) => f.name).join('; ') || 'Default department for this category', r.candidates[0].parts.filter((p) => p.value > 0).map((p) => p.label).join(', ')].join('. ');
  routeLog(id, `Assigned to ${AGENT[r.agent].name}`, why, 'rule');
  log('Routing', `Automatic assignment to ${AGENT[r.agent].name}`, id, 'system');
  if (!silent) toast(`${id} routed to ${AGENT[r.agent].name}`);
  return r;
}
export const incomingLeft = () => INCOMING_SEEDS.length - get().incoming;
export function ingest() {
  const s = get(), seed = INCOMING_SEEDS[s.incoming]; if (!seed) return null;
  const t = hydrate(seed, now()); const ai = aiOf(t); t.priority = ai.priority; t.dept = ai.department;
  if (ai.category === 'outage' && s.settings.automations.find((a) => a.id === 'A4')?.on) { const inc = s.incidents.find((i) => i.severity === 1 && i.status !== 'resolved'); if (inc) { t.incident = inc.id; t.messages.push({ id: uid('m'), by: 's', text: `Linked to incident ${inc.id} by automation`, at: now(), files: [] }); set({ incidents: s.incidents.map((i) => (i.id === inc.id ? { ...i, tickets: [...i.tickets, t.id] } : i)) }); } }
  set((x) => ({ tickets: [t, ...x.tickets], incoming: x.incoming + 1 }));
  log('Classification', `Classified as ${CATEGORY[ai.category].name} with ${Math.round(ai.confidence * 100)}% confidence`, t.id, 'system');
  const auto = s.settings.ai.autoRouting && ai.confidence * 100 >= s.settings.ai.autoRoute;
  if (auto) autoRoute(t.id, { silent: true }); else routeLog(t.id, 'Held for manual triage', s.settings.ai.autoRouting ? `Confidence ${Math.round(ai.confidence * 100)}% is below the threshold of ${s.settings.ai.autoRoute}%` : 'Automatic routing is switched off', 'held');
  const n = s.settings.notifications;
  if (ai.priority === 'critical' ? n.critical : n.assigned) notify({ title: `New ticket: ${t.subject}`, body: `${CUSTOMER[t.customer].name}, ${CATEGORY[ai.category].name}`, to: ['inbox', t.id], tone: ai.priority === 'critical' ? 'critical' : 'info' });
  toast(`${t.id} arrived: ${CATEGORY[ai.category].name}${auto ? ', routed automatically' : ', held for triage'}`);
  return t.id;
}
export function customerReplies(id) {
  const t = get().tickets.find((x) => x.id === id), de = aiOf(t).language.code === 'de';
  const reopen = get().settings.automations.find((a) => a.id === 'A1')?.on;
  edit([id], (x) => ({ messages: [...x.messages, { id: uid('m'), by: 'c', at: now(), files: [], text: de ? 'Vielen Dank für die Rückmeldung. Können Sie mir noch sagen, bis wann das erledigt ist?' : 'Thank you for the reply. Could you also tell me when this will be completed?', en: de ? 'Thank you for the reply. Could you also tell me when this will be completed?' : undefined }], ...(reopen && ['waiting', 'resolved'].includes(x.status) ? { status: 'open', resolvedAt: null, ...unpause(x) } : {}) }));
  if (reopen) log('Automation', 'Reopened because the customer replied', id, 'system');
  notify({ title: `${t.contact} replied`, body: t.subject, to: ['inbox', id] });
}

export function saveRule(rule) { if (!allow('rules')) return false; const exists = get().rules.some((r) => r.id === rule.id); const r = exists ? rule : { ...rule, id: `R${Math.max(...get().rules.map((x) => +x.id.slice(1)), 0) + 1}` }; set((s) => ({ rules: exists ? s.rules.map((x) => (x.id === r.id ? r : x)) : [...s.rules, r] })); log('Rules', exists ? `Changed rule “${r.name}”` : `Created rule “${r.name}”`, r.id); toast('Routing rule saved'); return true; }
export function deleteRule(id) { if (!allow('rules')) return; const r = get().rules.find((x) => x.id === id); set((s) => ({ rules: s.rules.filter((x) => x.id !== id) })); log('Rules', `Deleted rule “${r.name}”`, id); toast('Routing rule deleted'); }
export function moveRule(id, d) { if (!allow('rules')) return; set((s) => { const rs = [...s.rules], i = rs.findIndex((r) => r.id === id), j = i + d; if (j < 0 || j >= rs.length) return {}; [rs[i], rs[j]] = [rs[j], rs[i]]; return { rules: rs }; }); log('Rules', 'Changed the rule order', id); }
export function applyMoves(moves) { if (!allow('assign')) return; moves.forEach((m) => { edit([m.ticket], () => ({ agent: m.to })); routeLog(m.ticket, `Moved from ${AGENT[m.from].name} to ${AGENT[m.to].name}`, 'Workload balancing approved by ' + AGENT[me()].name); log('Routing', `Balanced workload: moved to ${AGENT[m.to].name}`, m.ticket); }); toast(`${moves.length} ticket${moves.length === 1 ? '' : 's'} reassigned`); }

export function updateIncident(id, patch, text, action) {
  if (!allow('escalate')) return false;
  const who = AGENT[me()].name;
  set((s) => ({ incidents: s.incidents.map((i) => (i.id === id ? { ...i, ...patch, ...(patch.status === 'resolved' ? { resolvedAt: now() } : patch.status ? { resolvedAt: null } : {}), updates: text ? [...i.updates, { at: now(), who, text }] : i.updates } : i)) }));
  log('Incident', action, id); toast(`${id} updated`); return true;
}
export function createIncident(d) { if (!allow('escalate')) return null; const id = `INC-${Math.max(...get().incidents.map((i) => +i.id.slice(4))) + 1}`; set((s) => ({ incidents: [{ id, status: 'investigating', startedAt: now(), resolvedAt: null, services: [d.service], cause: '', tickets: d.ticket ? [d.ticket] : [], dept: AGENT[d.owner].dept, ...d, updates: [{ at: now(), who: AGENT[me()].name, text: `Severity ${d.severity} declared.` }] }, ...s.incidents], tickets: s.tickets.map((t) => (t.id === d.ticket ? { ...t, incident: id } : t)) })); log('Incident', `Declared severity ${d.severity}`, id); notify({ title: `${id}: ${d.title}`, body: `Severity ${d.severity}`, to: ['sla', id], tone: d.severity === 1 ? 'critical' : 'info' }); toast(`${id} created`); return id; }

export function saveArticle(a, note, major) {
  if (!allow('publish')) return null;
  const today = new Date(now()).toISOString().slice(0, 10);
  const old = get().articles.find((x) => x.id === a.id);
  let next;
  if (old) { const [x, y] = old.version.split('.').map(Number); const version = major ? `${x + 1}.0` : `${x}.${y + 1}`; next = { ...a, version, updated: today, owner: me(), history: [[version, today, note || 'Edited'], ...old.history] }; }
  else { const id = `KB-${Math.max(...get().articles.map((x) => +x.id.slice(3))) + 1}`; next = { ...a, id, version: '1.0', updated: today, owner: me(), tags: a.tags || [], status: 'published', history: [['1.0', today, 'First version']] }; }
  set((s) => ({ articles: old ? s.articles.map((x) => (x.id === next.id ? next : x)) : [next, ...s.articles] }));
  log('Knowledge', old ? `Published version ${next.version}` : 'Created article', next.id); toast(`${next.id} version ${next.version} published`); return next.id;
}

/** Changes one settings section. `what` is written to the audit log. */
export function saveSettings(section, patch, what, quiet) {
  if (section !== 'demo' && !allow('settings')) return false;
  set((s) => ({ settings: { ...s.settings, [section]: Array.isArray(patch) ? patch : { ...s.settings[section], ...patch } } }));
  if (section === 'language' && patch.locale) setLocale(patch.locale);
  if (what) log('Settings', what, section === 'ai' ? 'AI thresholds' : section[0].toUpperCase() + section.slice(1));
  if (!quiet) toast('Setting saved'); return true;
}
export function setAgent(id, patch, what) { if (!allow('settings')) return; set((s) => ({ agents: s.agents.map((a) => (a.id === id ? { ...a, ...patch } : a)) })); log('Settings', what, AGENT[id].name); toast('Team member updated'); }
export function setRole(role) { set((s) => ({ user: { ...s.user, role } })); toast(`You are now viewing as ${role === 'admin' ? 'Administrator' : role === 'lead' ? 'Team lead' : role === 'agent' ? 'Agent' : 'Viewer'}`, 'info'); }
export function eraseContact(customer, contact) {
  if (!allow('settings')) return;
  const first = contact;
  set((s) => ({ tickets: s.tickets.map((t) => (t.customer === customer && t.contact === contact ? { ...t, contact: 'Erased contact', messages: t.messages.map((m) => (m.by === 'c' ? { ...m, text: '[Content erased after a deletion request]', en: undefined, files: [] } : { ...m, text: m.text.replaceAll(first.split(' ').pop(), '[erased]').replaceAll(first.split(' ')[0], '[erased]') })) } : t)) }));
  log('Privacy', 'Erased personal data of one contact', CUSTOMER[customer].name); toast('Personal data erased from all tickets of this contact');
}

/** Watches deadlines and raises notifications once per ticket and state. */
const warned = new Set();
export function watchDeadlines(first) {
  const s = get(), n = s.settings.notifications, auto = s.settings.automations.find((a) => a.id === 'A2')?.on;
  for (const t of s.tickets) {
    if (t.status === 'resolved') continue;
    const sla = slaOf(t, s.settings.sla), key = `${t.id}${sla.kind}${sla.state}`;
    if (!['risk', 'breached'].includes(sla.state) || warned.has(key)) continue;
    warned.add(key); if (first) continue;
    if (sla.state === 'breached' ? n.breach : n.slaRisk && auto) notify({ title: sla.state === 'breached' ? `${t.id} missed its ${sla.kind === 'respond' ? 'first response' : 'resolution'} target` : `${t.id} is close to its deadline`, body: t.subject, to: ['inbox', t.id], tone: sla.state === 'breached' ? 'critical' : 'info' });
  }
}
export const duplicatesOf = (t) => findDuplicates(t, get().tickets, get().settings.ai.duplicate);
