/** Fictional support staff. `capacity` is the number of open tickets the person can comfortably hold. */
export const AGENTS = [
  { id: 'mara', name: 'Mara Lindqvist', role: 'lead', dept: 'success', title: 'Support Operations Lead', langs: ['en', 'de'], skills: ['Contracts', 'Retention', 'Incidents'], capacity: 5, senior: true, online: true },
  { id: 'jonas', name: 'Jonas Petersen', role: 'agent', dept: 'technical', title: 'Senior Support Engineer', langs: ['en', 'de'], skills: ['API', 'Integrations'], capacity: 7, senior: true, online: true },
  { id: 'priyanka', name: 'Priyanka Rao', role: 'agent', dept: 'technical', title: 'Support Engineer', langs: ['en'], skills: ['API', 'Onboarding'], capacity: 8, senior: false, online: true },
  { id: 'lukas', name: 'Lukas Ammann', role: 'agent', dept: 'technical', title: 'Support Engineer', langs: ['de', 'en'], skills: ['Integrations', 'Onboarding'], capacity: 8, senior: false, online: true },
  { id: 'celia', name: 'Celia Moreau', role: 'agent', dept: 'billing', title: 'Senior Billing Specialist', langs: ['en'], skills: ['Invoicing', 'Refunds', 'Contracts'], capacity: 7, senior: true, online: true },
  { id: 'benedikt', name: 'Benedikt Hauer', role: 'agent', dept: 'billing', title: 'Billing Specialist', langs: ['de', 'en'], skills: ['Invoicing', 'Refunds'], capacity: 8, senior: false, online: true },
  { id: 'tomasz', name: 'Tomasz Wilk', role: 'agent', dept: 'access', title: 'Identity Specialist', langs: ['en', 'de'], skills: ['SSO', 'GDPR'], capacity: 7, senior: true, online: true },
  { id: 'amara', name: 'Amara Osei', role: 'agent', dept: 'access', title: 'Access Specialist', langs: ['en'], skills: ['SSO', 'Onboarding'], capacity: 8, senior: false, online: true },
  { id: 'henrike', name: 'Henrike Voss', role: 'agent', dept: 'success', title: 'Enterprise Success Manager', langs: ['de', 'en'], skills: ['Retention', 'Contracts'], capacity: 6, senior: true, online: true },
  { id: 'diego', name: 'Diego Ferrán', role: 'agent', dept: 'success', title: 'Customer Success Manager', langs: ['en'], skills: ['Retention', 'Onboarding'], capacity: 7, senior: false, online: false },
  { id: 'sunniva', name: 'Sunniva Dahl', role: 'agent', dept: 'reliability', title: 'Incident Commander', langs: ['en'], skills: ['Incidents', 'API'], capacity: 5, senior: true, online: true },
  { id: 'emre', name: 'Emre Kaplan', role: 'agent', dept: 'reliability', title: 'Reliability Engineer', langs: ['de', 'en'], skills: ['Incidents', 'Integrations'], capacity: 6, senior: false, online: true },
];
export const AGENT = Object.fromEntries(AGENTS.map((a) => [a.id, a]));

/** Fictional customers. Every domain uses the reserved .example TLD. */
export const CUSTOMERS = [
  { id: 'bruckner', name: 'Brückner Anlagenbau GmbH', country: 'Germany', industry: 'Industrial engineering', plan: 'Enterprise', vip: true, seats: 1850, since: 2019, health: 61, csat: 3.9, products: ['Flow', 'Sync', 'Identity'], renewal: '2027-02-28' },
  { id: 'osprey', name: 'Osprey Mutual Insurance', country: 'United States', industry: 'Insurance', plan: 'Enterprise', vip: true, seats: 3200, since: 2020, health: 48, csat: 3.4, products: ['Flow', 'Vault', 'Identity'], renewal: '2026-12-31' },
  { id: 'feldmann', name: 'Feldmann & Töchter Pharma AG', country: 'Switzerland', industry: 'Pharmaceuticals', plan: 'Enterprise', vip: true, seats: 940, since: 2021, health: 82, csat: 4.6, products: ['Vault', 'Identity'], renewal: '2027-06-30' },
  { id: 'norrvik', name: 'Norrvik Logistics AB', country: 'Sweden', industry: 'Logistics', plan: 'Enterprise', vip: true, seats: 2100, since: 2018, health: 74, csat: 4.3, products: ['Flow', 'Sync'], renewal: '2027-04-15' },
  { id: 'castellane', name: 'Castellane Retail Group', country: 'France', industry: 'Retail', plan: 'Business', vip: false, seats: 620, since: 2022, health: 66, csat: 4.0, products: ['Flow', 'Sync'], renewal: '2027-01-31' },
  { id: 'solarys', name: 'Solarys Energie GmbH', country: 'Germany', industry: 'Renewable energy', plan: 'Business', vip: false, seats: 410, since: 2022, health: 57, csat: 3.7, products: ['Flow', 'Vault'], renewal: '2026-12-15' },
  { id: 'harrow', name: 'Harrow Lane Hospitals', country: 'United Kingdom', industry: 'Healthcare', plan: 'Enterprise', vip: true, seats: 2750, since: 2020, health: 70, csat: 4.1, products: ['Vault', 'Identity', 'Flow'], renewal: '2027-03-31' },
  { id: 'kitano', name: 'Kitano Precision KK', country: 'Japan', industry: 'Manufacturing', plan: 'Business', vip: false, seats: 380, since: 2023, health: 88, csat: 4.8, products: ['Sync'], renewal: '2027-08-31' },
  { id: 'veldkamp', name: 'Veldkamp Foods B.V.', country: 'Netherlands', industry: 'Food production', plan: 'Business', vip: false, seats: 540, since: 2021, health: 71, csat: 4.2, products: ['Flow', 'Sync'], renewal: '2027-05-31' },
  { id: 'talvera', name: 'Talvera Capital S.A.', country: 'Spain', industry: 'Financial services', plan: 'Enterprise', vip: true, seats: 1320, since: 2021, health: 53, csat: 3.6, products: ['Vault', 'Identity'], renewal: '2027-01-15' },
  { id: 'alderfinch', name: 'Alder & Finch LLP', country: 'United Kingdom', industry: 'Legal services', plan: 'Team', vip: false, seats: 85, since: 2024, health: 79, csat: 4.4, products: ['Vault'], renewal: '2027-09-30' },
  { id: 'rheintal', name: 'Rheintal Maschinenwerk AG', country: 'Switzerland', industry: 'Machinery', plan: 'Business', vip: false, seats: 460, since: 2020, health: 76, csat: 4.3, products: ['Flow', 'Sync'], renewal: '2027-02-15' },
  { id: 'quayside', name: 'Quayside Freight Ltd', country: 'Ireland', industry: 'Freight', plan: 'Team', vip: false, seats: 120, since: 2023, health: 64, csat: 3.9, products: ['Flow'], renewal: '2026-11-30' },
  { id: 'pinecrest', name: 'Pinecrest School District', country: 'United States', industry: 'Education', plan: 'Team', vip: false, seats: 240, since: 2024, health: 81, csat: 4.5, products: ['Flow', 'Identity'], renewal: '2027-07-31' },
];
export const CUSTOMER = Object.fromEntries(CUSTOMERS.map((c) => [c.id, c]));
