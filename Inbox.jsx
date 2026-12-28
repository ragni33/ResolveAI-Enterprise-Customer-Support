import { useState } from 'react';
import { MessagesSquare } from 'lucide-react';
import { useStore, useUi } from '../store/store.js';
import { go } from '../store/actions.js';
import { Queue, filterTickets } from '../components/Queue.jsx';
import { Conversation } from '../components/Conversation.jsx';
import { Aside } from '../components/Aside.jsx';
import { Empty, cx } from '../components/ui.jsx';
export default function Inbox({ param }) {
  const s = useStore(), inbox = useUi((u) => u.inbox), [aside, setAside] = useState(false);
  const explicit = s.tickets.find((t) => t.id === param), t = explicit || filterTickets(s, inbox)[0];
  return <div className={cx('inbox', explicit ? 'has' : 'none', aside && 'showaside')}><Queue selected={t?.id} onSelect={(id) => { setAside(false); go('inbox', id); }} />
    {t ? <><Conversation ticket={t} onBack={() => go('inbox')} onAside={() => setAside(!aside)} /><Aside key={t.id} ticket={t} onClose={() => setAside(false)} /></> : <div className="conv"><Empty icon={MessagesSquare} title="Select a ticket">The conversation and Copilot open here.</Empty></div>}</div>;
}
