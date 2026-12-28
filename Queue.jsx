import { useMemo, useState } from 'react';
import { Mail, MessageCircle, LayoutPanelTop, Phone, SlidersHorizontal, X, Inbox as InboxIcon, Star } from 'lucide-react';
import { SearchBox, Select, SlaTimer, Btn, Chip, Empty, IconBtn, Pop, Field, Av, cx, useTick } from './ui.jsx';
import { ThreadGlyph } from './Brand.jsx';
import { useStore, useUi, setUi, aiOf, isLow } from '../store/store.js';
import { assign, setStatus, setPriority } from '../store/actions.js';
import { EscalateDialog } from './EscalateDialog.jsx';
import { slaOf } from '../logic/sla.js';
import { CATEGORY, CHANNELS, CHANNEL, DEPARTMENTS, PRIORITIES, PRIORITY, STATUSES, SENTIMENTS } from '../data/reference.js';
import { CUSTOMER } from '../data/people.js';
import { since } from '../logic/format.js';
export const CH_ICON = { email: Mail, chat: MessageCircle, portal: LayoutPanelTop, phone: Phone };
export const VIEWS = [['open', 'All open'], ['mine', 'Assigned to me'], ['unassigned', 'Unassigned'], ['risk', 'Deadline at risk'], ['vip', 'VIP customers'], ['review', 'AI needs review'], ['resolved', 'Resolved']];
export function filterTickets(s, { q, view, f, sort }) {
  const sla = (t) => slaOf(t, s.settings.sla), words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const inView = { open: (t) => t.status !== 'resolved', mine: (t) => t.agent === s.user.id && t.status !== 'resolved', unassigned: (t) => !t.agent && t.status !== 'resolved', risk: (t) => ['risk', 'breached'].includes(sla(t).state), vip: (t) => CUSTOMER[t.customer].vip && t.status !== 'resolved', review: (t) => t.status !== 'resolved' && isLow(t, s), resolved: (t) => t.status === 'resolved' }[view];
  const rows = s.tickets.filter((t) => { if (!inView(t)) return false; const a = aiOf(t); if (f.status && t.status !== f.status || f.priority && t.priority !== f.priority || f.channel && t.channel !== f.channel || f.dept && t.dept !== f.dept || f.lang && a.language.code !== f.lang || f.sentiment && a.sentiment.label !== f.sentiment || f.category && a.category !== f.category) return false; if (!words.length) return true; const hay = [t.id, t.subject, t.contact, CUSTOMER[t.customer].name, CATEGORY[a.category].name, ...t.messages.map((m) => `${m.text} ${m.en || ''}`)].join(' ').toLowerCase(); return words.every((w) => hay.includes(w)); });
  const due = (t) => { const x = sla(t); return x.state === 'paused' ? 9e15 : x.remaining ?? 9e15; };
  const by = { deadline: (a, b) => due(a) - due(b), newest: (a, b) => b.updatedAt - a.updatedAt, priority: (a, b) => PRIORITY[a.priority].rank - PRIORITY[b.priority].rank || due(a) - due(b), frustration: (a, b) => aiOf(b).frustration - aiOf(a).frustration }[sort];
  return rows.sort(by);
}
export function Queue({ selected, onSelect }) {
  const s = useStore(), ib = useUi((u) => u.inbox), minute = Math.floor(useTick() / 20); const [esc, setEsc] = useState(false);
  const patch = (p) => setUi((u) => ({ inbox: { ...u.inbox, ...p } }));
  const rows = useMemo(() => filterTickets(s, ib), [s, ib, minute]);
  const checked = ib.checked.filter((id) => s.tickets.some((t) => t.id === id)), nF = Object.values(ib.f).filter(Boolean).length;
  const setF = (k) => (v) => patch({ f: { ...ib.f, [k]: v } }); const done = () => patch({ checked: [] });
  const any = (n) => [['', n]];
  return <section className="queue" aria-label="Ticket queue">
    <div className="qhead"><div className="row"><Select label="View" value={ib.view} onChange={(view) => patch({ view, checked: [] })} options={VIEWS} /><Select label="Sort by" value={ib.sort} onChange={(sort) => patch({ sort })} options={[['deadline', 'Next deadline'], ['newest', 'Latest activity'], ['priority', 'Priority'], ['frustration', 'Frustration']]} /></div>
      <div className="row"><SearchBox value={ib.q} onChange={(q) => patch({ q })} placeholder="Search tickets" /><Pop end width={280} trigger={(p) => <IconBtn icon={SlidersHorizontal} label={nF ? `Filters, ${nF} active` : 'Filters'} {...p}>{nF > 0 && <b className="dotn">{nF}</b>}</IconBtn>}><div className="stack s" style={{ padding: 9 }}>
        <Field label="Status"><Select small value={ib.f.status} onChange={setF('status')} options={[...any('Any status'), ...STATUSES]} /></Field><Field label="Priority"><Select small value={ib.f.priority} onChange={setF('priority')} options={[...any('Any priority'), ...PRIORITIES]} /></Field><Field label="Channel"><Select small value={ib.f.channel} onChange={setF('channel')} options={[...any('Any channel'), ...CHANNELS]} /></Field><Field label="Department"><Select small value={ib.f.dept} onChange={setF('dept')} options={[...any('Any department'), ...DEPARTMENTS]} /></Field>
        <div className="row"><Field label="Language"><Select small value={ib.f.lang} onChange={setF('lang')} options={[['', 'Any'], ['en', 'English'], ['de', 'German']]} /></Field><Field label="Sentiment"><Select small value={ib.f.sentiment} onChange={setF('sentiment')} options={[...any('Any'), ...SENTIMENTS]} /></Field></div><Btn small onClick={() => patch({ f: {} })} disabled={!nF}>Clear filters</Btn></div></Pop></div></div>
    {checked.length ? <div className="bulk"><label className="row strong small nowrap"><input type="checkbox" className="chk" aria-label="Clear selection" checked onChange={done} />{checked.length} selected</label><div className="row" style={{ gap: 4, marginLeft: 'auto' }}><Select small auto label="Assign selected tickets" value="" onChange={(v) => { if (v) { assign(checked, v); done(); } }} options={[['', 'Assign'], ...s.agents.map((a) => [a.id, a.name])]} style={{ width: 82 }} /><Pop end trigger={(p) => <Btn small {...p}>Update</Btn>}>{(close) => <>{STATUSES.filter((x) => !['new', 'escalated'].includes(x.id)).map((x) => <button type="button" className="mi" key={x.id} onClick={() => { setStatus(checked, x.id); done(); close(); }}>Set to {x.name.toLowerCase()}</button>)}{PRIORITIES.map((x) => <button type="button" className="mi" key={x.id} onClick={() => { setPriority(checked, x.id); done(); close(); }}>{x.name} priority</button>)}<button type="button" className="mi danger" onClick={() => { setEsc(true); close(); }}>Escalate</button></>}</Pop><IconBtn icon={X} size={15} label="Clear selection" onClick={done} /></div></div>
      : <div className="qcount"><label className="row"><input type="checkbox" className="chk" aria-label="Select all tickets in this view" checked={false} onChange={() => patch({ checked: rows.map((r) => r.id) })} disabled={!rows.length} /><span>{rows.length} ticket{rows.length === 1 ? '' : 's'}</span></label>{nF > 0 && <button type="button" className="link small" onClick={() => patch({ f: {} })}>Clear {nF} filter{nF > 1 ? 's' : ''}</button>}</div>}
    <ul className="qlist scroll">{rows.map((t) => <Row key={t.id} t={t} low={isLow(t, s)} sel={selected === t.id} checked={checked.includes(t.id)} onCheck={() => patch({ checked: checked.includes(t.id) ? checked.filter((x) => x !== t.id) : [...checked, t.id] })} onSelect={() => onSelect(t.id)} />)}
      {!rows.length && <Empty icon={InboxIcon} title="No tickets match" action={<Btn small onClick={() => patch({ q: '', f: {}, view: 'open' })}>Show all open tickets</Btn>}>Try another view or remove a filter.</Empty>}</ul>
    {esc && <EscalateDialog ids={checked} onClose={() => setEsc(false)} onDone={done} />}
  </section>;
}
function Row({ t, sel, checked, onCheck, onSelect, low }) {
  const a = aiOf(t), c = CUSTOMER[t.customer], I = CH_ICON[t.channel];
  return <li className={cx('qitem', sel && 'picked', checked && 'chkd')}><input type="checkbox" className="chk" aria-label={`Select ${t.id}`} checked={checked} onChange={onCheck} />
    <button type="button" className="qrow" aria-current={sel} onClick={onSelect}>
      <span className="row"><span className={cx('clip strong grow', t.status === 'new' && 'isnew')}>{t.subject}</span><SlaTimer ticket={t} /></span>
      <span className="row small mid"><I size={13} aria-label={CHANNEL[t.channel].name} style={{ flex: 'none' }} /><span className="clip grow">{c.name}</span>{c.vip && <Star size={12} fill="currentColor" aria-label="VIP" style={{ color: 'var(--amber)', flex: 'none' }} />}<span className="dim">{since(t.updatedAt)}</span></span>
      <span className="row"><ThreadGlyph ticket={t} negative={a.sentiment.label === 'negative'} /><span className="grow row" style={{ gap: 5, justifyContent: 'flex-end' }}>{['critical', 'high'].includes(t.priority) && <Chip tone={t.priority === 'critical' ? 'red' : 'amber'}>{PRIORITY[t.priority].name}</Chip>}{t.status === 'escalated' && <Chip tone="red">Escalated</Chip>}<Chip tone={low ? 'line' : 'ai'} title={low ? 'Low confidence, please review' : undefined}>{CATEGORY[a.category].name}{low ? '?' : ''}</Chip>{t.agent ? <Av id={t.agent} /> : null}</span></span>
    </button></li>;
}
