import { useEffect, useRef, useState } from 'react';
import { Paperclip, Languages, Lock, ArrowLeft, Ellipsis, TriangleAlert, MessageSquareReply, Route, FileText, Info, Radio, PanelRight, UserRoundX } from 'lucide-react';
import { Av, Btn, Chip, Dialog, IconBtn, Pop, Select, SlaTimer, cx, Marked } from './ui.jsx';
import { useStore, aiOf } from '../store/store.js';
import { assign, setStatus, setPriority, customerReplies, autoRoute, go, log } from '../store/actions.js';
import { Composer } from './Composer.jsx';
import { EscalateDialog } from './EscalateDialog.jsx';
import { AGENT, CUSTOMER } from '../data/people.js';
import { CHANNEL, PRIORITIES, STATUSES, DEPT } from '../data/reference.js';
import { stamp } from '../logic/format.js';
import { detectPII, maskPII, SENSITIVE_BLOCK } from '../ai/index.js';

export function Conversation({ ticket, onBack, onAside }) {
  const agents = useStore((s) => s.agents), auto = useStore((s) => s.settings.language.autoTranslate), [esc, setEsc] = useState(false), [file, setFile] = useState(null);
  const end = useRef(null), ai = aiOf(ticket), cust = CUSTOMER[ticket.customer];
  useEffect(() => { const el = end.current; if (el) el.scrollTop = el.scrollHeight; }, [ticket.id, ticket.messages.length]);
  return <section className="conv" aria-label="Conversation">
    <header className="convhead"><div className="row tp">{onBack && <IconBtn icon={ArrowLeft} label="Back to queue" className="onlysmall" onClick={onBack} />}<div className="grow"><h1 className="convtitle">{ticket.subject}</h1><p className="mid small row wrap" style={{ gap: '2px 10px', marginTop: 3 }}><span>{ticket.contact}, {cust.name}</span><span className="dim num">{ticket.id}</span><span className="dim">{CHANNEL[ticket.channel].name}</span><SlaTimer ticket={ticket} verbose /></p></div>
      {onAside && <IconBtn icon={PanelRight} label="Show details" className="onlymid" onClick={onAside} />}
      <Pop end trigger={(p) => <IconBtn icon={Ellipsis} label="More actions" {...p} />}>{(close) => <>
        <button type="button" className="mi" onClick={() => { autoRoute(ticket.id); close(); }}><Route size={15} />Route automatically</button>
        <button type="button" className="mi" onClick={() => { customerReplies(ticket.id); close(); }}><MessageSquareReply size={15} />Simulate a customer reply</button>
        <button type="button" className="mi" onClick={() => { go('intelligence', ticket.id); close(); }}><Info size={15} />Open full analysis</button>
        {ticket.agent && <button type="button" className="mi" onClick={() => { assign([ticket.id], ''); close(); }}><UserRoundX size={15} />Remove assignment</button>}
        <button type="button" className="mi danger" onClick={() => { setEsc(true); close(); }}><TriangleAlert size={15} />Escalate</button></>}</Pop></div>
      {!ticket.mergedInto && <div className="convctl"><Select small label="Status" value={ticket.status} onChange={(v) => (v === 'escalated' ? setEsc(true) : setStatus([ticket.id], v))} options={STATUSES} /><Select small label="Priority" value={ticket.priority} onChange={(v) => setPriority([ticket.id], v)} options={PRIORITIES.map((p) => [p.id, `${p.name} priority`])} /><Select small label="Assigned agent" value={ticket.agent || ''} onChange={(v) => assign([ticket.id], v)} options={[['', `Unassigned (${DEPT[ticket.dept].short})`], ...agents.map((a) => [a.id, `${a.name}${a.online ? '' : ' (offline)'}`])]} /></div>}
    </header>
    {ticket.incident && <button type="button" className="incbar" onClick={() => go('sla', ticket.incident)}><Radio size={14} />Part of incident {ticket.incident}<span className="link" style={{ marginLeft: 'auto' }}>Open incident</span></button>}
    {ticket.status === 'escalated' && ticket.escalation && <div className="incbar red"><TriangleAlert size={14} /><span className="clip">Escalated {stamp(ticket.escalation.at)}: {ticket.escalation.reason}</span></div>}
    <div className="thread scroll" ref={end} tabIndex={0} aria-label="Messages">{ticket.messages.map((m) => <Message key={m.id} m={m} ticket={ticket} auto={auto} onFile={setFile} />)}</div>
    {ticket.status === 'resolved' && !ticket.mergedInto ? <div className="composer row between"><span className="mid">Resolved {ticket.resolvedAt ? stamp(ticket.resolvedAt) : ''}{ticket.csat ? `. Customer rating ${ticket.csat} of 5` : ''}</span><Btn onClick={() => setStatus([ticket.id], 'open')}>Reopen</Btn></div> : <Composer key={ticket.id} ticket={ticket} />}
    {esc && <EscalateDialog ids={[ticket.id]} onClose={() => setEsc(false)} />}
    {file && <FileDialog f={file} onClose={() => setFile(null)} />}
  </section>;
}
function Message({ m, ticket, auto, onFile }) {
  const [en, setEn] = useState(auto), mask = useStore((s) => s.settings.privacy.maskSensitive), [show, setShow] = useState(false);
  useEffect(() => setEn(auto), [auto]);
  if (m.by === 's') return <p className="sysmsg"><span>{m.text}</span><span className="dim">{stamp(m.at)}</span></p>;
  const name = m.by === 'c' ? ticket.contact : AGENT[m.agent].name; const raw = en && m.en ? m.en : m.text;
  const hard = detectPII(raw).filter((p) => SENSITIVE_BLOCK.has(p.kind)); const text = mask && !show ? maskPII(raw, SENSITIVE_BLOCK) : raw;
  return <article className={cx('msg', m.by)}><div className="mhead">{m.by === 'c' ? <Av name={ticket.contact} /> : <Av id={m.agent} />}<b>{name}</b>{m.by === 'n' && <Chip tone="amber"><Lock size={11} />Internal note</Chip>}{m.ai && <Chip tone="ai">{m.ai === 'accepted' ? 'AI draft, approved' : 'AI draft, edited'}</Chip>}<time className="dim small">{stamp(m.at)}</time>{m.en && <button type="button" className="link small row" style={{ gap: 4, marginLeft: 'auto' }} onClick={() => setEn(!en)}><Languages size={13} />{en ? 'Show German' : 'Show English'}</button>}</div>
    <div className="mbody">{mask && !show ? text : <Marked text={text} spans={hard.map((p) => ({ ...p, cls: 'pii', title: p.label }))} />}</div>
    {hard.length > 0 && mask && <button type="button" className="link small" onClick={() => { if (!show) log('Privacy', `Revealed a hidden ${hard[0].label}`, ticket.id); setShow(!show); }}>{show ? 'Hide sensitive data' : `Reveal ${hard[0].label} (logged)`}</button>}
    {m.files?.map((f) => <button type="button" key={f.name} className="filechip" onClick={() => onFile(f)}><Paperclip size={13} />{f.name}<span className="dim">{f.size}</span></button>)}
    {m.sources?.length > 0 && <p className="dim tiny" style={{ marginTop: 6 }}>Sources used: {m.sources.join(', ')}</p>}</article>;
}
const PREVIEW = { csv: 'run_id;started_at;workflow;status\n88121;07:20:14;claims-intake;503\n88122;07:20:15;claims-intake;503\n88123;07:20:19;adjuster-routing;503', log: '07:30:02 connect erp-prod ... 503 service unavailable\n07:30:07 retry 1 ... 503 service unavailable\n07:30:22 retry 2 ... 503 service unavailable\n07:31:22 connection suspended', pdf: 'Document preview\n\nThis is a synthetic attachment. The prototype stores file names and sizes only.', xlsx: 'date;disruption;duration\n2026-10-02;Workflow delays;5h 40m\n2026-10-21;Sign-in latency;3h 30m\n2026-11-17;Workflow runners down;ongoing' };
function FileDialog({ f, onClose }) { return <Dialog title={f.name} sub={`${f.size}, synthetic sample content`} onClose={onClose} footer={<Btn onClick={onClose}>Close</Btn>}><pre className="filepre scroll"><FileText size={16} />{'\n'}{PREVIEW[f.name.split('.').pop()] ?? PREVIEW.pdf}</pre></Dialog>; }
