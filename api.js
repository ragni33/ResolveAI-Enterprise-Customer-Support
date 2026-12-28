/**
 * Simulated API. Screens call these async functions and never import the simulation directly, so each one
 * can be replaced by a fetch() to a real backend. Suggested endpoints are noted per function.
 */
import { analyse, compose, buildIndex, search, answerFromPassages } from '../ai/index.js';

let control = { latency: true, takeFailure: () => false };
export const configure = (c) => { control = { ...control, ...c }; };
export class ApiError extends Error {}
const wait = (ms) => new Promise((r) => setTimeout(r, control.latency ? ms : 0));
async function call(ms, fn) {
  await wait(ms * (0.8 + Math.random() * 0.4));
  if (control.takeFailure()) throw new ApiError('The service did not respond (simulated error).');
  return fn();
}
let memo = { articles: null, index: null };
export const indexFor = (articles) => { if (memo.articles !== articles) memo = { articles, index: buildIndex(articles.filter((a) => a.status === 'published')) }; return memo.index; };

export const api = {
  /** POST /v1/analyse */
  analyse: (text, context) => call(700, () => analyse(text, context)),
  /** POST /v1/retrieve */
  retrieve: (articles, query, opts) => call(450, () => search(indexFor(articles), query, opts)),
  /** POST /v1/drafts */
  draft: (articles, input) => call(900, () => { const sources = search(indexFor(articles), input.text, { limit: 8, lang: input.lang }); return compose({ ...input, sources }); }),
  /** POST /v1/answers */
  answer: (articles, query, lang) => call(800, () => { const passages = search(indexFor(articles), query, { limit: 5, lang }); return { passages, answer: answerFromPassages(passages) }; }),
  /** POST /v1/messages. Requires `approvedBy`; the prototype has no other way to send. */
  send: (message) => { if (!message.approvedBy) return Promise.reject(new ApiError('A response needs human approval before it is sent.')); return call(650, () => ({ ok: true })); },
  /** POST /v1/integrations/:id/test */
  testIntegration: () => call(900, () => ({ ok: true })),
};
