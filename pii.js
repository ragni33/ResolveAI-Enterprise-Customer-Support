/** Pattern-based detection of sensitive information. A real deployment would add a named-entity model. */
const KINDS = [
  ['iban', 'IBAN', /\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){3,7}(?: ?[A-Z0-9]{1,3})?\b/g],
  ['card', 'Card number', /\b(?:\d{4}[ -]){3}\d{4}\b/g],
  ['email', 'Email address', /\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+\b/g],
  ['phone', 'Phone number', /(?<![\w-])\+\d{1,3}[ \d()/-]{7,}\d/g],
  ['secret', 'Password or key', /\b(?:password|passwort|api[ -]?key|token)\s*(?:is|ist|:|=)\s*\S+/gi],
  ['userid', 'User ID', /\b[A-Z]{2}-\d{5}\b/g],
];
export const SENSITIVE_BLOCK = new Set(['iban', 'card', 'secret']);
export function detectPII(text) {
  const out = [];
  for (const [kind, label, re] of KINDS) for (const m of text.matchAll(re)) if (!out.some((o) => m.index < o.end && m.index + m[0].length > o.start)) out.push({ kind, label, text: m[0], start: m.index, end: m.index + m[0].length });
  return out.sort((a, b) => a.start - b.start);
}
export function maskPII(text, kinds) {
  let out = '', i = 0;
  for (const f of detectPII(text)) { if (kinds && !kinds.has(f.kind)) continue; out += text.slice(i, f.start) + `[${f.label} hidden]`; i = f.end; }
  return out + text.slice(i);
}
