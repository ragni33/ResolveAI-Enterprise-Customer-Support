import { useEffect, useRef, useState, useId, useSyncExternalStore } from 'react';
import { X, CircleAlert, RotateCw, Sparkles, FlaskConical, Ruler, Timer, Pause, Check, LoaderCircle, Search } from 'lucide-react';
import { slaOf, SLA_LABEL } from '../logic/sla.js';
import { countdown, pct } from '../logic/format.js';
import { now } from '../services/clock.js';
import { useStore } from '../store/store.js';
import { AGENT } from '../data/people.js';
import { PRIORITY, STATUS, SENTIMENTS } from '../data/reference.js';

export const cx = (...a) => a.filter(Boolean).join(' ');
/* one shared one-second ticker */
let tick = 0; const subs = new Set(); let iv;
const subTick = (l) => { subs.add(l); iv ||= setInterval(() => { tick++; subs.forEach((f) => f()); }, 1000); return () => { subs.delete(l); if (!subs.size) { clearInterval(iv); iv = null; } }; };
export const useTick = () => useSyncExternalStore(subTick, () => tick);

export function Btn({ kind, small, icon: I, busy, children, className, ...p }) { return <button type="button" className={cx('btn', kind, small && 's', className)} {...p} disabled={p.disabled || busy}>{busy ? <LoaderCircle size={15} className="spin" /> : I && <I size={15} />}{children}</button>; }
export function IconBtn({ icon: I, label, size = 17, ...p }) { return <button type="button" className={cx('ib', p.className)} aria-label={label} title={label} {...p}><I size={size} />{p.children}</button>; }
export function Select({ value, onChange, options, label, small, auto, ...p }) { return <select className={cx('sel', small && 's', auto && 'auto')} aria-label={label} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...p}>{options.map((o) => { const [v, n] = Array.isArray(o) ? o : [o.id, o.name]; return <option key={v} value={v}>{n}</option>; })}</select>; }
export function Field({ label, hint, children }) { return <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>; }
export function SearchBox({ value, onChange, placeholder, ...p }) { return <div className="search grow"><Search size={15} /><input className="inp" type="search" aria-label={placeholder} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} {...p} /></div>; }
export function Seg({ value, onChange, options, label }) { return <div className="seg" role="group" aria-label={label}>{options.map(([v, n]) => <button type="button" key={v} aria-pressed={value === v} onClick={() => onChange(v)}>{n}</button>)}</div>; }
export function Tabs({ value, onChange, options, label }) { const ref = useRef(null); useEffect(() => { const b = ref.current?.querySelector('[aria-selected="true"]'); if (b) ref.current.scrollLeft = b.offsetLeft - ref.current.offsetLeft - 40; }, [value]); return <div ref={ref} className="tabs" role="tablist" aria-label={label}>{options.map(([v, n]) => <button type="button" role="tab" key={v} aria-selected={value === v} onClick={() => onChange(v)}>{n}</button>)}</div>; }
export function Switch({ on, onChange, label, disabled }) { return <button type="button" className="switch" role="switch" aria-checked={!!on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)} />; }
export function Chip({ tone, children, ...p }) { const T = p.onClick ? 'button' : 'span'; return <T className={cx('chip', tone)} {...p}>{children}</T>; }
export function Prio({ p }) { return <span className={cx('prio', p)}><i aria-hidden="true"><b /><b /><b /></i>{PRIORITY[p].name}</span>; }
const ST = { new: 'teal', open: '', waiting: 'line', escalated: 'red', resolved: 'line' };
export const StatusChip = ({ s }) => <Chip tone={ST[s]}>{s === 'resolved' && <Check size={12} />}{STATUS[s].name}</Chip>;
export const SentChip = ({ s }) => <Chip tone={{ positive: 'teal', negative: 'red' }[s]}>{SENTIMENTS.find((x) => x.id === s).name}</Chip>;
const initials = (n) => n.replace(/^Dr /, '').split(/[\s&]+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('');
export function Av({ id, name, large }) { const a = useStore((s) => s.agents.find((x) => x.id === id)); const n = name || a?.name || '?'; return <span className={cx('av', large && 'l', name && 'cust', a && !a.online && 'off')} title={n} aria-hidden="true">{initials(n)}</span>; }
export const Person = ({ id }) => (AGENT[id] ? <span className="row" style={{ gap: 6, minWidth: 0 }}><Av id={id} /><span className="clip">{AGENT[id].name}</span></span> : <span className="dim">{id === 'system' ? 'ResolveAI' : 'Unassigned'}</span>);
export function Conf({ v, low = 65 }) { return <span className={cx('conf num', v * 100 < low && 'low')} title="Confidence of the simulated model"><i aria-hidden="true"><b style={{ width: `${v * 100}%` }} /></i>{pct(v)}</span>; }
export function Meter({ label, value, max = 100, color, text }) { return <div className="meter"><span>{label}</span><span className="num strong">{text ?? value}</span><i><b style={{ width: `${Math.min(100, (value / max) * 100)}%`, '--c': color }} /></i></div>; }
/** Three provenance labels: simulated AI, measured in this prototype, synthetic sample data. */
export function Sim({ kind = 'sim', children }) { const [I, t, tip] = { sim: [Sparkles, 'Simulated AI', 'Produced by transparent rules in this prototype, not by a language model'], measured: [Ruler, 'Measured here', 'Calculated live by running the prototype classifier on labelled examples'], synthetic: [FlaskConical, 'Illustrative data', 'Calculated from synthetic history. Not a real performance result'] }[kind]; return <span className={cx('sim', kind === 'measured' && 'meas', kind === 'synthetic' && 'syn')} title={tip}><I size={13} />{children || t}</span>; }
export function SlaTimer({ ticket, verbose }) {
  useTick(); const policy = useStore((s) => s.settings.sla); const s = slaOf(ticket, policy);
  if (s.remaining == null) return <span className={cx('sla', s.state)}><Check size={13} />{SLA_LABEL[s.state]}</span>;
  const t = s.state === 'paused' ? 'Paused' : `${s.remaining < 0 ? '+' : ''}${countdown(s.remaining)}`;
  return <span className={cx('sla', s.state)} title={`${s.kind === 'respond' ? 'First response' : 'Resolution'} target: ${SLA_LABEL[s.state].toLowerCase()}`}>{s.state === 'paused' ? <Pause size={13} /> : <Timer size={13} />}{t}{verbose && s.state !== 'paused' && <span style={{ fontWeight: 500 }}>{s.remaining < 0 ? 'over' : 'left to'} {s.remaining < 0 ? (s.kind === 'respond' ? 'response target' : 'resolution target') : s.kind === 'respond' ? 'respond' : 'resolve'}</span>}</span>;
}
export function Empty({ icon: I, title, children, action }) { return <div className="empty">{I && <I size={22} />}<h3>{title}</h3>{children && <p>{children}</p>}{action}</div>; }
export function ErrorNote({ error, retry }) { return <div className="err" role="alert"><CircleAlert size={16} /><span className="grow">{error.message}</span><button type="button" className="row strong" style={{ gap: 5 }} onClick={retry}><RotateCw size={14} />Try again</button></div>; }
export const Skeleton = ({ lines = 3 }) => <div className="stack s" role="status" aria-label="Loading">{Array.from({ length: lines }, (_, i) => <div key={i} className="sk" style={{ width: `${[96, 88, 92, 64][i % 4]}%` }} />)}</div>;

export function Dialog({ title, sub, onClose, children, footer, wide }) {
  const ref = useRef(null), id = useId();
  useEffect(() => { const prev = document.activeElement; const el = ref.current; (el.querySelector('[data-autofocus]') || el.querySelector('.body input, .body select, .body textarea, footer button') || el).focus?.(); return () => prev?.focus?.(); }, []);
  const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } if (e.key === 'Tab') { const f = [...ref.current.querySelectorAll('button:not(:disabled),input:not(:disabled),select,textarea,a[href]')]; if (!f.length) return; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } } };
  return <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()} onKeyDown={key}><div className={cx('dlg', wide && 'wide')} role="dialog" aria-modal="true" aria-labelledby={id} ref={ref} tabIndex={-1}><header><div><h1 id={id}>{title}</h1>{sub && <p className="dim small" style={{ marginTop: 2 }}>{sub}</p>}</div><IconBtn icon={X} label="Close" onClick={onClose} /></header><div className="body scroll">{children}</div>{footer && <footer>{footer}</footer>}</div></div>;
}
export function Confirm({ title, children, action, danger, onConfirm, onClose }) { return <Dialog title={title} onClose={onClose} footer={<><Btn onClick={onClose}>Cancel</Btn><Btn kind={danger ? 'solid-danger' : 'primary'} data-autofocus onClick={() => { onConfirm(); onClose(); }}>{action}</Btn></>}><div className="mid">{children}</div></Dialog>; }
export function Pop({ trigger, children, end, up, width }) {
  const [open, setOpen] = useState(false), ref = useRef(null);
  useEffect(() => { if (!open) return; const f = (e) => !ref.current?.contains(e.target) && setOpen(false); document.addEventListener('mousedown', f); return () => document.removeEventListener('mousedown', f); }, [open]);
  const close = () => setOpen(false);
  return <div className="rel" ref={ref} onKeyDown={(e) => e.key === 'Escape' && close()}>{trigger({ onClick: () => setOpen((o) => !o), 'aria-expanded': open })}{open && <div className={cx('pop', end && 'end', up && 'up')} style={{ width }}>{typeof children === 'function' ? children(close) : children}</div>}</div>;
}
/** Runs an async call with loading, error and retry handling. */
export function useAsync() {
  const [st, setSt] = useState({ busy: false, error: null }); const last = useRef(null), alive = useRef(true), runId = useRef(0);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const run = async (fn) => { last.current = fn; const id = ++runId.current; setSt({ busy: true, error: null }); try { const r = await fn(); if (alive.current && id === runId.current) setSt({ busy: false, error: null }); return id === runId.current ? r : undefined; } catch (error) { if (alive.current && id === runId.current) setSt({ busy: false, error }); return undefined; } };
  return { ...st, run, retry: () => last.current && run(last.current), clear: () => setSt({ busy: false, error: null }) };
}
/** Highlights spans in a text. spans: {start,end,cls,title}[] */
export function Marked({ text, spans }) {
  const s = [...spans].sort((a, b) => a.start - b.start || b.end - a.end); const out = []; let i = 0;
  s.forEach((m, k) => { if (m.start < i) return; out.push(text.slice(i, m.start), <mark key={k} className={m.cls} title={m.title}>{text.slice(m.start, m.end)}</mark>); i = m.end; });
  out.push(text.slice(i)); return <>{out}</>;
}
export const useNow = () => { useTick(); return now(); };
