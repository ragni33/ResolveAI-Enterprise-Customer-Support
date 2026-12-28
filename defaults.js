export const DEFAULT_RULES = [
  { id: 'R1', name: 'Outage reports go to Platform Reliability', enabled: true, when: [{ field: 'category', op: 'is', value: 'outage' }], then: { dept: 'reliability', priority: 'high' } },
  { id: 'R2', name: 'Enterprise complaints go to a senior success manager', enabled: true, when: [{ field: 'category', op: 'is', value: 'complaint' }], then: { dept: 'success', senior: true, priority: 'high' } },
  { id: 'R3', name: 'Cancellations go to Customer Success, even with a price mention', enabled: true, when: [{ field: 'category', op: 'is', value: 'cancellation' }], then: { dept: 'success', skill: 'Retention' } },
  { id: 'R4', name: 'VIP customers get a senior agent', enabled: true, when: [{ field: 'vip', op: 'is', value: 'yes' }], then: { senior: true } },
  { id: 'R5', name: 'High frustration raises the priority', enabled: true, when: [{ field: 'frustration', op: 'above', value: 70 }], then: { priority: 'high' } },
  { id: 'R6', name: 'Privacy requests need GDPR skills', enabled: true, when: [{ field: 'category', op: 'is', value: 'privacy' }], then: { dept: 'access', skill: 'GDPR' } },
  { id: 'R7', name: 'German billing questions prefer invoicing specialists', enabled: false, when: [{ field: 'category', op: 'is', value: 'billing' }, { field: 'language', op: 'is', value: 'de' }], then: { dept: 'billing', skill: 'Invoicing' } },
];

export const PERMISSIONS = [
  ['respond', 'Send customer responses'], ['correct', 'Correct AI classifications'], ['assign', 'Assign and update tickets'], ['escalate', 'Escalate and manage incidents'],
  ['rules', 'Change routing and automation'], ['publish', 'Publish knowledge articles'], ['settings', 'Change workspace settings'],
];
export const ROLES = [
  { id: 'admin', name: 'Administrator' }, { id: 'lead', name: 'Team lead' }, { id: 'agent', name: 'Agent' }, { id: 'viewer', name: 'Viewer' },
];
export const DEFAULT_SETTINGS = {
  sla: { critical: { first: 0.5, resolve: 8 }, high: { first: 1.5, resolve: 24 }, medium: { first: 4, resolve: 48 }, low: { first: 8, resolve: 96 } },
  deptTargets: { technical: 90, billing: 90, access: 95, success: 90, reliability: 95 },
  ai: { lowConfidence: 65, autoRoute: 80, duplicate: 55, autoRouting: true, explain: true, draftSuggestions: true },
  oversight: { reviewLow: true, secondReviewVip: false, blockSensitive: true },
  notifications: { slaRisk: true, breach: true, critical: true, assigned: true, lowConfidence: false },
  language: { reply: 'match', locale: 'en-GB', autoTranslate: false },
  retention: { conversations: 24, attachments: 12, audit: 36, aiLogs: 6 },
  privacy: { maskSensitive: true, trainingUse: false, dataRegion: 'EU (Frankfurt)', aiLogging: 'metadata' },
  savings: { classify: 1.5, draft: 4, route: 1 },
  roles: {
    admin: { respond: true, correct: true, assign: true, escalate: true, rules: true, publish: true, settings: true },
    lead: { respond: true, correct: true, assign: true, escalate: true, rules: true, publish: true, settings: true },
    agent: { respond: true, correct: true, assign: true, escalate: true, rules: false, publish: false, settings: false },
    viewer: { respond: false, correct: false, assign: false, escalate: false, rules: false, publish: false, settings: false },
  },
  automations: [
    { id: 'A1', name: 'Reopen a ticket when a customer replies', trigger: 'Customer replies to a waiting ticket', action: 'Set status to In progress', on: true },
    { id: 'A2', name: 'Notify the lead before a deadline is missed', trigger: 'Less than 25% of the time remains', action: 'Send an in-app notification', on: true },
    { id: 'A3', name: 'Escalate a breached critical ticket', trigger: 'A critical ticket passes its resolution target', action: 'Recommend escalation', on: true },
    { id: 'A4', name: 'Link outage reports to the open incident', trigger: 'New ticket is classified as Service interruption', action: 'Link to the newest open severity 1 incident', on: true },
  ],
  integrations: {
    zendesk: { state: 'planned', direction: 'Two-way', fields: { workspace: '', sync: 'Tickets and comments' } },
    salesforce: { state: 'planned', direction: 'Read', fields: { workspace: '', sync: 'Accounts and contacts' } },
    teams: { state: 'simulated', direction: 'Send', fields: { workspace: 'support-alerts', sync: 'Escalations' } },
    slack: { state: 'simulated', direction: 'Send', fields: { workspace: '#support-ops', sync: 'Escalations and breaches' } },
    n8n: { state: 'simulated', direction: 'Two-way', fields: { workspace: 'resolveai-events', sync: 'All ticket events' } },
  },
  demo: { latency: true, failNext: false, theme: 'light' },
};
