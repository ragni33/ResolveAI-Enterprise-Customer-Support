import { terms } from './text.js';
/** Small bridge vocabulary so German questions can also find English articles, as multilingual embeddings would. */
const BRIDGE = { rechnung: 'invoice', kundig: 'cancell', kundigung: 'cancell', vertrag: 'contract', gesperrt: 'lock', entsperr: 'unlock', loschung: 'deletion', losch: 'delet', dsgvo: 'gdpr', personenbezogen: 'personal', dat: 'data', such: 'search', dokument: 'document', storung: 'incident', wiederherstell: 'recovery', beschwerd: 'complaint', beschwer: 'complaint', bericht: 'report', fehl: 'error', ursach: 'caus', freigab: 'approval', erstatt: 'refund', auftrag: 'job', ergebniss: 'result' };
const expand = (ts) => ts.flatMap((t) => (BRIDGE[t] ? [t, ...terms(BRIDGE[t])] : [t]));

/** TF-IDF index over article sections. A vector database would replace this module. */
export function buildIndex(articles) {
  const docs = articles.flatMap((a) => a.sections.map((s, i) => ({ articleId: a.id, title: a.title, type: a.type, lang: a.lang, version: a.version, section: i, heading: s.h, body: s.body, tf: count([...terms(a.title), ...terms(a.title), ...terms(a.tags.join(' ')), ...terms(s.h), ...terms(s.body)]) })));
  const df = {};
  docs.forEach((d) => Object.keys(d.tf).forEach((t) => (df[t] = (df[t] || 0) + 1)));
  const idf = (t) => Math.log(1 + docs.length / (1 + (df[t] || 0)));
  docs.forEach((d) => { d.norm = Math.sqrt(Object.entries(d.tf).reduce((a, [t, f]) => a + (f * idf(t)) ** 2, 0)); });
  return { docs, idf, size: docs.length };
}
const count = (ts) => ts.reduce((a, t) => ((a[t] = (a[t] || 0) + 1), a), {});

/** @returns ranked passages with cosine score and the matching terms */
export function search(index, query, { limit = 5, lang, min = 0.04 } = {}) {
  const q = count(expand(terms(query)));
  const qn = Math.sqrt(Object.entries(q).reduce((a, [t, f]) => a + (f * index.idf(t)) ** 2, 0)) || 1;
  return index.docs.map((d) => {
    let dot = 0; const matched = [];
    for (const [t, f] of Object.entries(q)) if (d.tf[t]) { dot += f * d.tf[t] * index.idf(t) ** 2; matched.push(t); }
    return { ...d, score: Math.min(0.99, (dot / (qn * d.norm)) * (lang && d.lang === lang ? 1.12 : 1)), matched };
  }).filter((d) => d.score > min).sort((a, b) => b.score - a.score).slice(0, limit);
}
