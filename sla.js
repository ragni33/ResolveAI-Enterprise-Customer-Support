import { now, HOUR } from '../services/clock.js';
/**
 * Derives the service level state of a ticket. While a ticket waits on the customer its clock is paused
 * (`pausedAt`), and the paused time is added to both targets afterwards (`pausedMs`).
 */
export function slaOf(ticket, policy, at = now()) {
  const target = policy[ticket.priority];
  const paused = (ticket.pausedMs || 0) + (ticket.pausedAt ? at - ticket.pausedAt : 0);
  const respondDue = ticket.createdAt + target.first * HOUR, resolveDue = ticket.createdAt + target.resolve * HOUR + paused;
  const responded = ticket.firstResponseAt != null;
  const respondMissed = responded ? ticket.firstResponseAt > respondDue : at > respondDue;
  if (ticket.status === 'resolved') return { state: ticket.resolvedAt <= resolveDue ? 'met' : 'missed', kind: 'resolve', due: resolveDue, remaining: null, respondDue, resolveDue, respondMissed };
  const kind = responded ? 'resolve' : 'respond';
  const due = kind === 'respond' ? respondDue : resolveDue;
  const remaining = due - at;
  const span = (kind === 'respond' ? target.first : target.resolve) * HOUR;
  const state = ticket.pausedAt ? 'paused' : remaining < 0 ? 'breached' : remaining < span * 0.25 ? 'risk' : 'ok';
  return { state, kind, due, remaining, share: Math.max(0, Math.min(1, 1 - remaining / span)), respondDue, resolveDue, respondMissed };
}
export const SLA_LABEL = { ok: 'On track', risk: 'At risk', breached: 'Breached', paused: 'Paused', met: 'Met', missed: 'Missed' };
