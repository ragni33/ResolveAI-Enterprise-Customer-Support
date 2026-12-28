import { useEffect, useState } from 'react';
import { Sparkles, RefreshCw, Trash2, Send, ShieldAlert, StickyNote, Languages, PenLine, CircleAlert, EyeOff } from 'lucide-react';
import { Btn, IconBtn, Seg, Select, Dialog, Confirm, Skeleton, ErrorNote, Conf, Sim, useAsync, Marked, cx } from './ui.jsx';
import { useStore, aiOf, can, set } from '../store/store.js';
import { saveDraft, rejectDraft, recordReply, addNote, allow, go, toast } from '../store/actions.js';
import { api } from '../services/api.js';
import { render, TONES, customerText, detectPII, maskPII, SENSITIVE_BLOCK } from '../ai/index.js';
import { detectLanguage } from '../ai/text.js';
import { AGENT, CUSTOMER } from '../data/people.js';
import { CHANNEL, LANGUAGES } from '../data/reference.js';

export function useDraft(ticket) {
  const draft = useStore((s) => s.drafts[ticket.id]), settings = useStore((s) => s.settings), articles = useStore((s) => s.articles), user = useStore((s) => s.user);
  const job = useAsync(); const ai = aiOf(ticket);
  const lang = draft?.lang ?? (settings.language.reply === 'match' ? ai.language.code : settings.language.reply);
  const generate = async (opts = {}) => {
    const tone = opts.tone ?? draft?.comp?.tone ?? 'professional', variant = opts.variant ?? draft?.comp?.variant ?? 0, l = opts.lang ?? lang;
    const comp = await job.run(() => api.draft(articles, { category: ai.category, text: customerText(ticket), tone, variant, lang: l, contact: ticket.contact, agentName: AGENT[user.id].name, classification: ai }));
    if (comp) saveDraft(ticket.id, { comp, lang: l, text: render(comp, l), edited: false });
  };
  return { draft, lang, generate, job, ai };
}

export function Composer({ ticket, big, auto }) {
  const { draft, lang, generate, job, ai } = useDraft(ticket);
  const [mode, setMode] = useState('reply'), [note, setNote] = useState(''), [ask, setAsk] = useState(null), [review, setReview] = useState(false), [reject, setReject] = useState(false);
  const allowed = useStore((s) => can('respond', s)), hasDrafts = useStore((s) => s.settings.ai.draftSuggestions);
  useEffect(() => { setMode('reply'); setNote(''); job.clear(); }, [ticket.id]);
  useEffect(() => { if (auto && allowed && hasDrafts && !draft) generate(); }, [ticket.id]);
  if (ticket.mergedInto) return <div className="composer"><p className="mid">This ticket was merged. <button type="button" className="link" onClick={() => go('inbox', ticket.mergedInto)}>Open {ticket.mergedInto}</button></p></div>;
  const guarded = (fn, what) => (draft?.edited ? setAsk({ fn, what }) : fn());
  const comp = draft?.comp, open = !!draft || job.busy || job.error;
  const setLang = (l) => { if (l === lang) return; guarded(() => (comp ? saveDraft(ticket.id, { lang: l, text: render(comp, l), edited: false }) : saveDraft(ticket.id, { lang: l })), 'Your edits cannot be translated in this prototype. The draft will be replaced with the prepared version in the other language.'); };
  return <div className={cx('composer', big && 'big')}>
    {!big && <div className="row between" style={{ marginBottom: 8 }}><Seg label="Message type" value={mode} onChange={setMode} options={[['reply', 'Reply'], ['note', 'Internal note']]} />{mode === 'reply' && draft && <span className="dim small clip">To {ticket.contact} by {CHANNEL[ticket.channel].name.toLowerCase()}</span>}</div>}
    {mode === 'note' && !big ? <><textarea className="inp noteinp" rows={3} aria-label="Internal note" placeholder="Only your team can see this note" value={note} onChange={(e) => setNote(e.target.value)} /><div className="row" style={{ justifyContent: 'flex-end', marginTop: 8 }}><Btn icon={StickyNote} disabled={!note.trim()} onClick={() => { addNote(ticket.id, note.trim()); setNote(''); }}>Add note</Btn></div></>
      : !open ? <div className="row wrap">{hasDrafts && <Btn kind="ai" icon={Sparkles} onClick={() => allow('respond') && generate()}>Draft a reply with Copilot</Btn>}<Btn icon={PenLine} onClick={() => allow('respond') && saveDraft(ticket.id, { text: '', lang, manual: true })}>Write it yourself</Btn>{!hasDrafts && <span className="dim small">Draft suggestions are switched off in Settings.</span>}</div>
      : <div className={cx('draft', comp && 'isai')}>
        <div className="dbar">{comp && <Select small auto label="Tone" value={comp.tone} options={TONES} disabled={job.busy} onChange={(tone) => guarded(() => generate({ tone }), 'Changing the tone creates a new draft and replaces your edits.')} />}
          <Seg label="Reply language" value={lang} onChange={setLang} options={[['en', 'English'], ['de', 'German']]} /><span className="grow" />
          {comp && <IconBtn icon={RefreshCw} label="Regenerate draft" disabled={job.busy} onClick={() => guarded(() => generate({ variant: comp.variant + 1 }), 'Regenerating creates a new draft and replaces your edits.')} />}
          {!comp && hasDrafts && !job.busy && <Btn small kind="ai" icon={Sparkles} onClick={() => (draft?.text ? setAsk({ fn: () => generate(), what: 'The Copilot draft will replace the text you have written.' }) : generate())}>Draft with Copilot</Btn>}
          <IconBtn icon={Trash2} label="Discard draft" disabled={job.busy} onClick={() => (comp ? setReject(true) : discard(ticket.id))} /></div>
        {job.busy ? <div style={{ padding: 14 }}><Skeleton lines={5} /></div> : job.error ? <div style={{ padding: 12 }}><ErrorNote error={job.error} retry={job.retry} /></div>
          : <textarea className="dtext scroll" rows={big ? 14 : 8} aria-label="Response draft" placeholder={`Write your reply to ${ticket.contact}`} value={draft.text} onChange={(e) => saveDraft(ticket.id, { text: e.target.value, edited: true })} />}
        {!job.busy && !job.error && <div className="dfoot">{comp ? <><Sim>{draft.edited ? 'AI draft, edited by you' : 'Simulated AI draft'}</Sim><Conf v={comp.confidence} /><span className="row" style={{ gap: 4 }}>{comp.sources.map((s) => <button type="button" key={s.id} className="cite" title={`Open source ${s.articleId}`} onClick={() => go('knowledge', s.articleId)}>{s.n}</button>)}<span className="dim tiny">{comp.sources.length ? `${comp.sources.length} source${comp.sources.length > 1 ? 's' : ''}` : 'No source found'}</span></span></> : <span className="dim small">Written by you</span>}<span className="grow" /><Btn kind="primary" icon={Send} disabled={!draft.text.trim() || !allowed} title={allowed ? undefined : 'Your role cannot send responses'} onClick={() => setReview(true)}>Review and send</Btn></div>}
      </div>}
    {ask && <Confirm title="Replace your text?" action="Replace" onClose={() => setAsk(null)} onConfirm={ask.fn}>{ask.what}</Confirm>}
    {reject && <RejectDialog onClose={() => setReject(false)} onReject={(r) => { rejectDraft(ticket.id, r); setReject(false); }} />}
    {review && draft && <ReviewDialog ticket={ticket} draft={draft} lang={lang} ai={ai} onClose={() => setReview(false)} />}
  </div>;
}
function discard(id) { set((s) => { const drafts = { ...s.drafts }; delete drafts[id]; return { drafts }; }); toast('Draft discarded', 'info'); }

function RejectDialog({ onClose, onReject }) {
  const reasons = ['Wrong information', 'Wrong tone', 'Missing context', 'Wrong language', 'Not needed']; const [r, setR] = useState(reasons[0]);
  return <Dialog title="Discard this draft?" sub="Your reason is saved as AI feedback." onClose={onClose} footer={<><Btn onClick={onClose}>Keep draft</Btn><Btn kind="solid-danger" onClick={() => onReject(r)}>Discard draft</Btn></>}><div className="stack s">{reasons.map((x) => <label key={x} className="row"><input type="radio" className="chk" name="reason" checked={r === x} onChange={() => setR(x)} />{x}</label>)}</div></Dialog>;
}

/** The only path to sending: a named person has to confirm the final text. */
export function ReviewDialog({ ticket, draft, lang, ai, onClose }) {
  const settings = useStore((s) => s.settings), user = useStore((s) => s.user), agents = useStore((s) => s.agents);
  const [ok, setOk] = useState(false), [second, setSecond] = useState(''), job = useAsync();
  const pii = detectPII(draft.text), hard = pii.filter((p) => SENSITIVE_BLOCK.has(p.kind)), blocked = settings.oversight.blockSensitive && hard.length > 0;
  const written = detectLanguage(draft.text), mismatch = written.code !== ai.language.code && written.confidence > .7;
  const vip = CUSTOMER[ticket.customer].vip, needSecond = settings.oversight.secondReviewVip && vip, low = draft.comp && draft.comp.confidence * 100 < settings.ai.lowConfidence && settings.oversight.reviewLow;
  const send = async () => { const r = await job.run(() => api.send({ ticket: ticket.id, text: draft.text, approvedBy: user.id })); if (r?.ok) { onClose(); recordReply(ticket.id, draft.text, { ai: draft.comp ? (draft.edited ? 'edited' : 'accepted') : null, sources: draft.comp?.sources.map((s) => s.articleId) }); } };
  return <Dialog wide title="Approve this response" sub={`To ${ticket.contact}, ${CUSTOMER[ticket.customer].name}, by ${CHANNEL[ticket.channel].name.toLowerCase()}`} onClose={onClose} footer={<><Btn onClick={onClose}>Keep editing</Btn><Btn kind="primary" icon={Send} busy={job.busy} disabled={!ok || blocked || (needSecond && !second)} onClick={send}>Approve and send</Btn></>}>
    <div className="stack">
      <div className="finaltext"><Marked text={draft.text} spans={pii.map((p) => ({ ...p, cls: 'pii', title: p.label }))} /></div>
      {pii.length > 0 && <div className="warn"><ShieldAlert size={16} /><span className="grow">{blocked ? 'Sending is blocked: ' : 'Please check: '}{[...new Set(pii.map((p) => p.label))].join(', ')} found in the text.</span><button type="button" className="row strong" style={{ gap: 5 }} onClick={() => saveDraft(ticket.id, { text: maskPII(draft.text), edited: true })}><EyeOff size={14} />Hide</button></div>}
      {mismatch && <div className="warn"><Languages size={16} />The customer writes in {LANGUAGES[ai.language.code]}, but this response looks {LANGUAGES[written.code]}.</div>}
      {low && <div className="warn"><CircleAlert size={16} />Low confidence draft ({Math.round(draft.comp.confidence * 100)}%). Check facts and sources with extra care.</div>}
      {needSecond && <label className="field"><span>Second reviewer for VIP customers</span><Select label="Second reviewer" value={second} onChange={setSecond} options={[['', 'Choose a colleague'], ...agents.filter((a) => a.senior && a.id !== user.id).map((a) => [a.id, a.name])]} /></label>}
      <label className="row tp strong"><input type="checkbox" className="chk" style={{ marginTop: 2 }} checked={ok} onChange={(e) => setOk(e.target.checked)} />I have read this response and approve it as {AGENT[user.id].name}</label>
      {job.error && <ErrorNote error={job.error} retry={job.retry} />}
      <p className="dim tiny">This is a prototype. Nothing leaves your browser; the message is only added to the demo conversation.</p>
    </div>
  </Dialog>;
}
