/** Shared reference data. "Haldenworks" is the fictional software vendor whose support team uses ResolveAI. */
export const COMPANY = 'Haldenworks';

/** @type {{id:string,name:string,short:string}[]} */
export const DEPARTMENTS = [
  { id: 'technical', name: 'Technical Support', short: 'Technical' },
  { id: 'billing', name: 'Billing & Payments', short: 'Billing' },
  { id: 'access', name: 'Account & Access', short: 'Access' },
  { id: 'success', name: 'Customer Success', short: 'Success' },
  { id: 'reliability', name: 'Platform Reliability', short: 'Reliability' },
];
export const DEPT = Object.fromEntries(DEPARTMENTS.map((d) => [d.id, d]));

export const CATEGORIES = [
  { id: 'outage', short: 'Outage', name: 'Service interruption', dept: 'reliability', intent: 'Restore service' },
  { id: 'technical', short: 'Technical', name: 'Technical issue', dept: 'technical', intent: 'Fix a malfunction' },
  { id: 'howto', short: 'Question', name: 'Product question', dept: 'technical', intent: 'Learn how to do something' },
  { id: 'billing', short: 'Billing', name: 'Billing dispute', dept: 'billing', intent: 'Correct a charge' },
  { id: 'refund', short: 'Refund', name: 'Refund request', dept: 'billing', intent: 'Get money back' },
  { id: 'access', short: 'Access', name: 'Account access', dept: 'access', intent: 'Regain access' },
  { id: 'privacy', short: 'Privacy', name: 'Privacy request', dept: 'access', intent: 'Exercise data rights' },
  { id: 'cancellation', short: 'Cancel', name: 'Subscription cancellation', dept: 'success', intent: 'End or reduce contract' },
  { id: 'complaint', short: 'Complaint', name: 'Enterprise complaint', dept: 'success', intent: 'Escalate dissatisfaction' },
  { id: 'praise', short: 'Praise', name: 'Positive feedback', dept: 'success', intent: 'Share appreciation' },
];
export const CATEGORY = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export const CHANNELS = [
  { id: 'email', name: 'Email' },
  { id: 'chat', name: 'Live chat' },
  { id: 'portal', name: 'Support portal' },
  { id: 'phone', name: 'Phone' },
];
export const CHANNEL = Object.fromEntries(CHANNELS.map((c) => [c.id, c]));

export const PRIORITIES = [
  { id: 'critical', name: 'Critical', rank: 0 },
  { id: 'high', name: 'High', rank: 1 },
  { id: 'medium', name: 'Medium', rank: 2 },
  { id: 'low', name: 'Low', rank: 3 },
];
export const PRIORITY = Object.fromEntries(PRIORITIES.map((p) => [p.id, p]));

export const STATUSES = [
  { id: 'new', name: 'New' },
  { id: 'open', name: 'In progress' },
  { id: 'waiting', name: 'Waiting on customer' },
  { id: 'escalated', name: 'Escalated' },
  { id: 'resolved', name: 'Resolved' },
];
export const STATUS = Object.fromEntries(STATUSES.map((s) => [s.id, s]));

export const SENTIMENTS = [
  { id: 'positive', name: 'Positive' },
  { id: 'neutral', name: 'Neutral' },
  { id: 'negative', name: 'Negative' },
];
export const LANGUAGES = { en: 'English', de: 'German' };
export const SKILLS = ['API', 'Integrations', 'SSO', 'Invoicing', 'Refunds', 'Contracts', 'Incidents', 'GDPR', 'Onboarding', 'Retention'];
