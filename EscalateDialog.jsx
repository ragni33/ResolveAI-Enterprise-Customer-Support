import { useState } from 'react';
import { Btn, Dialog, Field, Select } from './ui.jsx';
import { useStore } from '../store/store.js';
import { escalate } from '../store/actions.js';
const REASONS = ['Service target missed', 'Customer frustration is high', 'VIP or renewal risk', 'Needs another department', 'Legal or compliance question'];
export function EscalateDialog({ ids, reason, onClose, onDone }) {
  const agents = useStore((s) => s.agents); const opts = reason && !REASONS.includes(reason) ? [reason, ...REASONS] : REASONS;
  const [r, setR] = useState(opts[0]), [to, setTo] = useState('mara'), [text, setText] = useState('');
  return <Dialog title={ids.length === 1 ? `Escalate ${ids[0]}` : `Escalate ${ids.length} tickets`} sub="The ticket moves to the person you choose and appears in the escalation history." onClose={onClose} footer={<><Btn onClick={onClose}>Cancel</Btn><Btn kind="solid-danger" onClick={() => { escalate(ids, text.trim() ? `${r}. ${text.trim()}` : r, to); onDone?.(); onClose(); }}>Escalate</Btn></>}><div className="stack">
    <Field label="Reason"><Select value={r} onChange={setR} options={opts.map((x) => [x, x])} /></Field>
    <Field label="Escalate to"><Select value={to} onChange={setTo} options={agents.filter((a) => a.senior).map((a) => [a.id, `${a.name}, ${a.title}`])} /></Field>
    <Field label="Context (optional)"><textarea className="inp" rows={2} value={text} onChange={(e) => setText(e.target.value)} /></Field>
  </div></Dialog>;
}
