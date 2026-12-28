import { CATEGORY, DEPT, PRIORITY, LANGUAGES } from '../data/reference.js';
import { CUSTOMER } from '../data/people.js';

export const RULE_FIELDS = {
  category: { name: 'Category', ops: ['is', 'is not'] }, language: { name: 'Language', ops: ['is', 'is not'] }, vip: { name: 'VIP customer', ops: ['is'] },
  frustration: { name: 'Frustration', ops: ['above', 'below'] }, urgency: { name: 'Urgency', ops: ['above', 'below'] }, channel: { name: 'Channel', ops: ['is', 'is not'] },
};
const factsOf = (ticket, ai) => ({ category: ticket.category || ai.category, language: ai.language.code, vip: CUSTOMER[ticket.customer].vip ? 'yes' : 'no', frustration: ai.frustration, urgency: ai.urgency, channel: ticket.channel });
const test = (f, { field, op, value }) => (op === 'is' ? f[field] === value : op === 'is not' ? f[field] !== value : op === 'above' ? f[field] > +value : f[field] < +value);

export const loadOf = (agentId, tickets) => tickets.filter((t) => t.agent === agentId && t.status !== 'resolved').length;

/** Runs all enabled rules in order, then scores every agent of the resulting department. */
export function route(ticket, ai, { rules, tickets, agents }) {
  const facts = factsOf(ticket, ai);
  const plan = { dept: CATEGORY[facts.category].dept, skill: null, senior: false, priority: ticket.priority || ai.priority };
  const fired = [];
  let fixed = false;
  for (const r of rules) {
    if (!r.enabled || !r.when.every((c) => test(facts, c))) continue;
    fired.push(r);
    if (r.then.dept && !fixed) { plan.dept = r.then.dept; fixed = true; }
    if (r.then.skill) plan.skill ||= r.then.skill;
    if (r.then.senior) plan.senior = true;
    if (r.then.priority && PRIORITY[r.then.priority].rank < PRIORITY[plan.priority].rank) plan.priority = r.then.priority;
  }
  const candidates = agents.filter((a) => a.dept === plan.dept).map((a) => {
    const load = loadOf(a.id, tickets) - (ticket.agent === a.id && ticket.status !== 'resolved' ? 1 : 0);
    const free = Math.max(0, 1 - load / a.capacity);
    const parts = [
      { label: a.langs.includes(facts.language) ? `Speaks ${LANGUAGES[facts.language]}` : `No ${LANGUAGES[facts.language]}`, value: a.langs.includes(facts.language) ? 30 : -30 },
      { label: `${load} of ${a.capacity} tickets`, value: Math.round(free * 40) },
    ];
    if (plan.skill) parts.push({ label: a.skills.includes(plan.skill) ? `${plan.skill} skill` : `No ${plan.skill} skill`, value: a.skills.includes(plan.skill) ? 18 : -8 });
    if (plan.senior) parts.push({ label: a.senior ? 'Senior agent' : 'Not senior', value: a.senior ? 16 : -8 });
    if (!a.online) parts.push({ label: 'Offline', value: -45 });
    return { id: a.id, score: Math.max(0, Math.min(99, parts.reduce((s, p) => s + p.value, 10))), parts, load };
  }).sort((x, y) => y.score - x.score);
  return { ...plan, fired, candidates, agent: candidates[0]?.id ?? null, summary: `${DEPT[plan.dept].name}${fired.length ? ` by ${fired.length} rule${fired.length > 1 ? 's' : ''}` : ' by category'}` };
}

/** Reasons to recommend an escalation; empty when none apply. */
export function escalationReasons(ticket, ai, sla) {
  if (['escalated', 'resolved'].includes(ticket.status)) return [];
  const vip = CUSTOMER[ticket.customer].vip, r = [];
  if (sla.state === 'breached') r.push('Service target missed');
  if (ai.frustration >= 60) r.push(`Frustration at ${ai.frustration}`);
  if (vip && sla.state === 'risk') r.push('VIP deadline at risk');
  if (ticket.priority === 'critical') r.push('Critical priority');
  return r.length > 1 || (vip && r.length) ? r : [];
}

/** Suggests moves from overloaded agents to colleagues in the same department. */
export function rebalance(tickets, agents, analysisOf) {
  const moves = [], load = Object.fromEntries(agents.map((a) => [a.id, loadOf(a.id, tickets)]));
  const util = (a) => load[a.id] / a.capacity;
  for (let i = 0; i < 6; i++) {
    let best = null;
    for (const from of agents) for (const to of agents) {
      if (from.dept !== to.dept || from.id === to.id || !to.online) continue;
      const gap = util(from) - (load[to.id] + 1) / to.capacity;
      if (gap > 0.12 && (!best || gap > best.gap)) {
        const t = tickets.find((x) => x.agent === from.id && !['escalated', 'resolved'].includes(x.status) && x.priority !== 'critical' && !moves.some((m) => m.ticket === x.id) && to.langs.includes(analysisOf(x).language.code));
        if (t) best = { gap, from: from.id, to: to.id, ticket: t.id };
      }
    }
    if (!best) break;
    moves.push(best); load[best.from]--; load[best.to]++;
  }
  return moves;
}
