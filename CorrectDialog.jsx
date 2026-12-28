import { useState } from 'react';
import { Btn, Dialog, Field, Select } from './ui.jsx';
import { aiOf } from '../store/store.js';
import { correct } from '../store/actions.js';
import { CATEGORIES, SENTIMENTS } from '../data/reference.js';
export function CorrectDialog({ ticket, onClose }) {
  const ai = aiOf(ticket); const [v, setV] = useState({ category: ai.category, sentiment: ai.sentiment.label, language: ai.language.code }), [note, setNote] = useState('');
  return <Dialog title="Correct the AI classification" sub={`${ticket.id}: ${ticket.subject}`} onClose={onClose} footer={<><Btn onClick={onClose}>Cancel</Btn><Btn kind="primary" onClick={() => correct(ticket.id, v, note.trim()) && onClose()}>Save correction</Btn></>}><div className="stack">
    <Field label="Category"><Select value={v.category} onChange={(category) => setV({ ...v, category })} options={CATEGORIES} /></Field>
    <Field label="Sentiment"><Select value={v.sentiment} onChange={(sentiment) => setV({ ...v, sentiment })} options={SENTIMENTS} /></Field>
    <Field label="Language"><Select value={v.language} onChange={(language) => setV({ ...v, language })} options={[['en', 'English'], ['de', 'German']]} /></Field>
    <Field label="Why was it wrong? (optional)" hint="Saved in the feedback history in AI Governance. This prototype does not retrain a model."><textarea className="inp" rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
  </div></Dialog>;
}
