import { MessageSquareText } from 'lucide-react';
import { Btn, Chip, Sim, SlaTimer, Empty } from '../components/ui.jsx';
import { useStore, aiOf } from '../store/store.js';
import { go } from '../store/actions.js';
import { Composer } from '../components/Composer.jsx';
import { Summary, Steps, KnowledgeHits } from '../components/Aside.jsx';
import { slaOf } from '../logic/sla.js';
import { CUSTOMER } from '../data/people.js';
import { CATEGORY, LANGUAGES } from '../data/reference.js';
export default function Copilot({ param }) {
  const s = useStore();
  const waiting = s.tickets.filter((t) => !['resolved', 'waiting'].includes(t.status) && [...t.messages].reverse().find((m) => m.by === 'c' || m.by === 'a')?.by === 'c').sort((a, b) => slaOf(a, s.settings.sla).remaining - slaOf(b, s.settings.sla).remaining);
  const t = s.tickets.find((x) => x.id === param) || waiting[0];
  const draft = t && s.drafts[t.id], comp = draft?.comp, lastC = t && [...t.messages].reverse().find((m) => m.by === 'c');
  return <div className="split"><section className="panel side"><div className="phead"><h2>Waiting for a reply</h2><span className="dim num">{waiting.length}</span></div><ul className="scroll fill">{waiting.map((x) => <li key={x.id}><button type="button" className="lrow" aria-current={x.id === t?.id} onClick={() => go('copilot', x.id)}><span className="grow"><span className="clip strong" style={{ display: 'block' }}>{x.subject}</span><span className="dim small clip" style={{ display: 'block' }}>{CUSTOMER[x.customer].name}</span></span><span className="stack s" style={{ alignItems: 'flex-end', gap: 3 }}><SlaTimer ticket={x} />{s.drafts[x.id]?.comp && <Chip tone="ai">Draft ready</Chip>}</span></button></li>)}{!waiting.length && <Empty title="No one is waiting">Every customer has received a reply.</Empty>}</ul></section>
    <div className="main scroll">{!t ? <Empty icon={MessageSquareText} title="All caught up" /> : <div className="cols c-6-4"><div className="stack"><div className="row wrap between"><div className="grow"><h1>{t.subject}</h1><p className="mid small">{t.contact}, {CUSTOMER[t.customer].name}, writes in {LANGUAGES[aiOf(t).language.code]}</p></div><Btn small onClick={() => go('inbox', t.id)}>Open conversation</Btn></div>
      <blockquote className="lastmsg">{lastC.text}</blockquote>
      <section className="panel"><div className="phead"><h2>Response draft</h2><Sim /></div><Composer key={t.id} ticket={t} big auto /></section>
      {comp && <section className="panel"><div className="phead"><h2>Where each statement comes from</h2></div><ul>{comp.parts.map((p, i) => <li key={i} className="lrow tp" style={{ alignItems: 'flex-start' }}><span className="grow">{p[draft.lang]}</span>{p.cite ? <button type="button" className="chip ai" onClick={() => go('knowledge', comp.sources[p.cite - 1].articleId)}>{comp.sources[p.cite - 1].articleId}</button> : <span className="dim small nowrap">Phrase template</span>}</li>)}</ul><p className="pfoot dim small">{draft.edited ? 'This shows the original draft. Your edits are not traced to a source.' : 'Statements with an article number are supported by that knowledge article. Phrase templates contain no facts.'}</p></section>}</div>
      <div className="stack"><section className="panel pbody"><h2 style={{ marginBottom: 8 }}>Summary</h2><Summary t={t} /></section><section className="panel pbody"><h2 style={{ marginBottom: 8 }}>Next steps for {CATEGORY[aiOf(t).category].name.toLowerCase()}</h2><Steps t={t} /></section><section className="panel pbody"><h2 style={{ marginBottom: 8 }}>Suggested knowledge</h2><KnowledgeHits t={t} limit={4} /></section></div></div>}</div></div>;
}
