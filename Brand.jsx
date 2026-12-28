/** The mark is a finished thread: customer turns below the line, support turns above, closed by a full dot. */
export function Mark({ size = 28, tone = '#f2f4f4', accent = '#35c3a7', ai = '#a996f2' }) {
  return <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M3 14h16" stroke={tone} strokeWidth="1.6" strokeLinecap="round" opacity=".55" /><rect x="4" y="14" width="3.6" height="9" rx="1.8" fill={tone} /><rect x="9.6" y="5" width="3.6" height="9" rx="1.8" fill={ai} /><rect x="15.2" y="14" width="3.6" height="5.5" rx="1.8" fill={tone} /><circle cx="22.6" cy="14" r="3.6" fill={accent} /></svg>;
}
export function Wordmark({ color = 'currentColor', size = 19 }) { return <span style={{ fontSize: size, fontWeight: 660, letterSpacing: '-.035em', color, lineHeight: 1, whiteSpace: 'nowrap' }}>Resolve<span style={{ fontWeight: 460, fontStretch: '80%', letterSpacing: '-.01em', marginLeft: 1.5 }}>AI</span></span>; }

/**
 * Thread glyph: the shape of a conversation at a glance. Bars below the line are customer messages, bars above are
 * replies, small ticks are notes. The end shows who has the next move.
 */
export function ThreadGlyph({ ticket, negative, width = 66 }) {
  const ms = ticket.messages.filter((m) => m.by !== 's').slice(-7);
  const last = [...ticket.messages].reverse().find((m) => m.by === 'c' || m.by === 'a');
  const done = ticket.status === 'resolved', ours = last?.by === 'c';
  const h = (m) => 3 + Math.min(5.5, m.text.length / 55);
  const label = `${ms.filter((m) => m.by === 'c').length} customer messages, ${ms.filter((m) => m.by === 'a').length} replies. ${done ? 'Resolved' : ours ? 'Customer is waiting for us' : 'Waiting on the customer'}`;
  const end = ms.length * 7 + 5;
  return <svg width={width} height="20" viewBox={`0 0 ${width} 20`} role="img" aria-label={label} style={{ flex: 'none' }}><title>{label}</title><path d={`M1 10H${end - 3}`} stroke="var(--line-strong)" />{ms.map((m, i) => m.by === 'n' ? <circle key={i} cx={i * 7 + 3.5} cy="10" r="1.6" fill="var(--amber)" /> : <rect key={i} x={i * 7 + 2} width="3" rx="1.5" y={m.by === 'c' ? 10 : 10 - h(m)} height={h(m)} fill={m.by === 'a' ? 'var(--teal)' : negative && i >= ms.length - 3 ? 'var(--red)' : 'var(--ink-3)'} />)}<circle cx={end} cy="10" r="2.6" fill={done ? 'var(--teal)' : 'var(--surface)'} stroke={done ? 'var(--teal)' : ours ? 'var(--amber)' : 'var(--ink-3)'} strokeWidth="1.5" /></svg>;
}
