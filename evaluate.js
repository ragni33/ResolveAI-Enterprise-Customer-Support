import { analyse } from './classify.js';
import { CATEGORIES } from '../data/reference.js';
/** Runs the classifier on labelled tickets. These are the only measured quality figures in the prototype. */
export function evaluate(examples) {
  const rows = examples.map((e) => { const r = analyse(e.text); return { id: e.id, subject: e.subject, gold: e.gold, predicted: r.category, confidence: r.confidence, lang: r.language.code, evidence: r.evidence, ok: r.category === e.gold }; });
  const acc = (rs) => (rs.length ? rs.filter((r) => r.ok).length / rs.length : null);
  const matrix = CATEGORIES.map((g) => CATEGORIES.map((p) => rows.filter((r) => r.gold === g.id && r.predicted === p.id).length));
  return { rows, matrix, n: rows.length, accuracy: acc(rows), accuracyEn: acc(rows.filter((r) => r.lang === 'en')), accuracyDe: acc(rows.filter((r) => r.lang === 'de')), nDe: rows.filter((r) => r.lang === 'de').length };
}
