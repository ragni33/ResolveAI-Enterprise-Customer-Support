import { useState } from 'react';
import { BookOpen, TriangleAlert, Copy, Star, PencilLine, Check, UserRoundPlus } from 'lucide-react';
import { Btn, Chip, Conf, Meter, Sim, SentChip, StatusChip, Tabs, IconBtn } from './ui.jsx';
import { X } from 'lucide-react';
import { useStore, aiOf, isLow } from '../store/store.js';
import { assign, go, merge, confirmClassification, duplicatesOf, log } from '../store/actions.js';
import { set } from '../store/store.js';
import { indexFor } from '../services/api.js';
import { search, customerText, summariseConversation, nextSteps } from '../ai/index.js';
import { route, escalationReasons } from '../logic/routing.js';
import { slaOf } from '../logic/sla.js';
import { CorrectDialog } from './CorrectDialog.jsx';
import { EscalateDialog } from './EscalateDialog.jsx';
import { AGENT, CUSTOMER } from '../data/people.js';
import { CATEGORY, DEPT, LANGUAGES } from '../data/reference.js';
import { isoDate, num } from '../logic/format.js';

export function Aside({ ticket, onClose }) {
  const [tab, setTab] = useState('copilot');
  return <aside className="aside" aria-label="Ticket details"><div className="asidetabs"><Tabs label="Details" value={tab} onChange={setTab} options={[['copilot', 'Copilot'], ['signals', 'Signals'], ['customer', 'Customer']]} />{onClose && <IconBtn icon={X} label="Close details" className="onlymid" onClick={onClose} />}</div><div className="asidebody scroll">{tab === 'copilot' ? <CopilotTab t={ticket} /> : tab === 'signals' ? <SignalsTab t={ticket} /> : <CustomerTab t={ticket} />}</div></aside>;
}
export function Summary({ t }) { const ai = aiOf(t); return <dl className="sumlist">{summariseConversation(t, ai, { agent: AGENT[t.agent]?.name || 'The team' }).map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{x.text}</dd></div>)}</dl>; }
const NONE = [];
export function Steps({ t }) {
  const done = useStore((s) => s.tickets.find((x) => x.id === t.id)?.steps) || NONE, ai = aiOf(t);
  const toggle = (s) => { set((st) => ({ tickets: st.tickets.map((x) => (x.id === t.id ? { ...x, steps: done.includes(s) ? done.filter((y) => y !== s) : [...done, s] } : x)) })); if (!done.includes(s)) log('Ticket', `Completed step: ${s}`, t.id); };
  return <div className="stack s">{nextSteps(ai.category).filter((s) => !(t.incident && s.startsWith('Link the ticket'))).map((s) => <label key={s} className="row tp"><input type="checkbox" className="chk" style={{ marginTop: 2 }} checked={done.includes(s)} onChange={() => toggle(s)} /><span style={done.includes(s) ? { textDecoration: 'line-through', color: 'var(--ink-3)' } : undefined}>{s}</span></label>)}</div>;
}
export function KnowledgeHits({ t, limit = 3 }) { const articles = useStore((s) => s.articles), ai = aiOf(t); const seen = new Set(); const hits = search(indexFor(articles), customerText(t), { limit: 10, lang: ai.language.code, min: .08 }).filter((h) => !seen.has(h.articleId) && seen.add(h.articleId)).slice(0, limit); return hits.length ? <ul className="stack s">{hits.map((h) => <li key={h.articleId}><button type="button" className="kbhit" onClick={() => go('knowledge', h.articleId)}><BookOpen size={15} /><span className="grow"><span className="strong">{h.title}</span><span className="dim small">{h.articleId}, version {h.version}</span></span><span className="num small dim" title="Similarity score">{h.score.toFixed(2)}</span></button></li>)}</ul> : <p className="dim small">No article is similar enough. Consider writing one.</p>; }
function CopilotTab({ t }) {
  const s = useStore(), ai = aiOf(t), sla = slaOf(t, s.settings.sla), reasons = escalationReasons(t, ai, sla), dups = duplicatesOf(t), plan = route(t, ai, s), [esc, setEsc] = useState(false);
  const best = plan.candidates[0], suggest = best && t.status !== 'resolved' && t.agent !== best.id && (!t.agent || AGENT[t.agent].dept !== plan.dept);
  return <><section><div className="row between"><h3>Summary</h3><Sim /></div><Summary t={t} /></section>
    {reasons.length > 0 && <section className="callout red"><h3 className="row"><TriangleAlert size={15} />Escalation recommended</h3><p>{reasons.join('. ')}.</p><Btn small onClick={() => setEsc(true)}>Escalate</Btn></section>}
    {suggest && <section className="callout"><h3 className="row"><UserRoundPlus size={15} />Better match: {AGENT[best.id].name}</h3><p>{DEPT[plan.dept].name}. {best.parts.filter((p) => p.value > 0).map((p) => p.label).join(', ')}.</p><Btn small onClick={() => assign([t.id], best.id, 'Accepted an AI recommendation')}>Assign</Btn></section>}
    {dups.length > 0 && <section><h3>Possible duplicate</h3>{dups.map((d) => <div key={d.id} className="dup"><button type="button" className="link" onClick={() => go('inbox', d.id)}>{d.id}</button><span className="grow small mid">{d.score}% similar: {d.reasons.join(', ')}</span><Btn small icon={Copy} onClick={() => merge(t.id, d.id)}>Merge</Btn></div>)}</section>}
    {t.status !== 'resolved' && <section><h3>Next steps</h3><Steps t={t} /></section>}
    <section><h3>Suggested knowledge</h3><KnowledgeHits t={t} /></section>
    {esc && <EscalateDialog ids={[t.id]} reason={reasons[0]} onClose={() => setEsc(false)} />}</>;
}
function SignalsTab({ t }) {
  const ai = aiOf(t), s = useStore(), low = isLow(t, s), [fix, setFix] = useState(false), show = s.settings.ai.explain;
  return <><section><div className="row between"><h3>{CATEGORY[ai.category].name}</h3>{ai.corrected ? <Chip tone="teal"><Check size={12} />Corrected by a person</Chip> : <Conf v={ai.confidence} low={s.settings.ai.lowConfidence} />}</div><p className="mid small">Intent: {ai.intent.toLowerCase()}</p>
      {show && !ai.corrected && <p className="small" style={{ marginTop: 6 }}>{ai.evidence.length ? <>Based on {ai.evidence.slice(0, 4).map((e, i) => <span key={e.text}>{i > 0 && ', '}<mark className="ev">{e.text}</mark></span>)}.</> : 'No known signal words were found, so this is only a guess.'}</p>}
      {low && <div className="warn" style={{ marginTop: 10 }}>Confidence is below {s.settings.ai.lowConfidence}%. Please check this classification.</div>}
      <div className="row" style={{ marginTop: 10 }}>{low && <Btn small icon={Check} onClick={() => confirmClassification(t.id)}>It is correct</Btn>}<Btn small icon={PencilLine} onClick={() => setFix(true)}>Correct it</Btn></div></section>
    <section className="stack"><Meter label="Urgency" value={ai.urgency} color={ai.urgency > 71 ? 'var(--red)' : ai.urgency > 41 ? 'var(--amber)' : 'var(--teal)'} />{show && ai.urgencyFactors.length > 0 && <Factors f={ai.urgencyFactors} />}<Meter label="Frustration" value={ai.frustration} color={ai.frustration > 69 ? 'var(--red)' : ai.frustration > 39 ? 'var(--amber)' : 'var(--teal)'} />{show && ai.frustrationFactors.length > 0 && <Factors f={ai.frustrationFactors} />}</section>
    <section><dl className="kv"><dt>Sentiment</dt><dd><SentChip s={ai.sentiment.label} /></dd><dt>Language</dt><dd>{LANGUAGES[ai.language.code]}</dd><dt>Department</dt><dd>{DEPT[ai.department].name}</dd></dl></section>
    {ai.topics.length > 0 && <section><h3>Topics</h3><div className="row wrap" style={{ gap: 5 }}>{ai.topics.map((x) => <Chip key={x.name}>{x.name}</Chip>)}</div></section>}
    <section><button type="button" className="link" onClick={() => go('intelligence', t.id)}>Open full analysis</button></section>{fix && <CorrectDialog ticket={t} onClose={() => setFix(false)} />}</>;
}
export const Factors = ({ f }) => <ul className="factors">{f.slice(0, 5).map((x) => <li key={x.label}><span className="clip">{x.label}</span><span className="num">{x.value > 0 ? '+' : ''}{x.value}</span></li>)}</ul>;
function CustomerTab({ t }) {
  const c = CUSTOMER[t.customer], tickets = useStore((s) => s.tickets), other = tickets.filter((x) => x.customer === c.id && x.id !== t.id);
  return <><section><div className="row"><span className="grow"><h3>{c.name}</h3><p className="mid small">{c.industry}, {c.country}</p></span>{c.vip && <Chip tone="amber"><Star size={11} fill="currentColor" />VIP</Chip>}</div></section>
    <section><Meter label="Account health" value={c.health} color={c.health < 55 ? 'var(--red)' : c.health < 70 ? 'var(--amber)' : 'var(--teal)'} /><dl className="kv" style={{ marginTop: 12 }}><dt>Contact</dt><dd>{t.contact}</dd><dt>Plan</dt><dd>{c.plan}</dd><dt>Seats</dt><dd>{num(c.seats)}</dd><dt>Products</dt><dd>{c.products.map((p) => `Halden ${p}`).join(', ')}</dd><dt>Customer since</dt><dd>{c.since}</dd><dt>Renewal</dt><dd>{isoDate(c.renewal)}</dd><dt>Average rating</dt><dd>{num(c.csat, 1)} of 5</dd></dl></section>
    <section><h3>Other tickets</h3>{other.length ? <ul>{other.map((x) => <li key={x.id}><button type="button" className="othert" onClick={() => go('inbox', x.id)}><span className="clip grow">{x.subject}</span><StatusChip s={x.status} /></button></li>)}</ul> : <p className="dim small">No other tickets from this customer.</p>}</section></>;
}

