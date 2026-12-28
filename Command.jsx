import { useMemo, useState } from 'react';
import { ArrowUp, ArrowDown, Zap, Minus, CircleCheck } from 'lucide-react';
import { Btn, Seg, Select, Sim, SlaTimer, Empty, Prio, Person, useTick, cx } from '../components/ui.jsx';
import { LineChart, Bars, Spark, ChartPanel } from '../components/charts.jsx';
import { ThreadGlyph } from '../components/Brand.jsx';
import { useStore, aiOf, isLow, setUi } from '../store/store.js';
import { go, ingest } from '../store/actions.js';
import { slice, summarise, buckets, groupBy } from '../logic/metrics.js';
import { slaOf } from '../logic/sla.js';
import { rebalance } from '../logic/routing.js';
import { DEPARTMENTS, CHANNELS, CATEGORY } from '../data/reference.js';
import { CUSTOMER } from '../data/people.js';
import { num, pct, mins, hours, dayMonth, time } from '../logic/format.js';
import { EPOCH, DAY, now } from '../services/clock.js';

function Delta({ cur, prev, good, fmt }) { if (cur == null || prev == null) return null; const d = cur - prev, flat = Math.abs(d) < Math.abs(prev) * .005, up = d > 0, I = flat ? Minus : up ? ArrowUp : ArrowDown; return <span className={cx('delta', !flat && good != null && ((up === (good === 'up')) ? 'g' : 'b'))}><I size={12} aria-hidden="true" />{fmt(Math.abs(d))}<span className="sr">{up ? 'higher' : 'lower'} than the previous period</span></span>; }
export default function Command() {
  const s = useStore(), [days, setDays] = useState(30), [dept, setDept] = useState(''); const slow = Math.floor(useTick() / 5);
  const d = useMemo(() => { const rows = slice({ days, dept }), prev = slice({ days, offset: days, dept }); const size = days > 60 ? 7 : days > 14 ? 3 : 1; const bs = buckets(rows, days, size).map((b) => ({ ...b, m: summarise(b.rows, s.settings.savings) })); const daily = buckets(rows, days, days > 60 ? 7 : 1), pd = buckets(slice({ days, offset: days, dept }).map((r) => ({ ...r, d: r.d - days })), days, days > 60 ? 7 : 1); return { rows, cur: summarise(rows, s.settings.savings), prev: summarise(prev, s.settings.savings), bs, daily, pd }; }, [days, dept, s.settings.savings]);
  const live = s.tickets.filter((t) => t.status !== 'resolved' && (!dept || t.dept === dept));
  const urgent = useMemo(() => live.map((t) => ({ t, sla: slaOf(t, s.settings.sla), ai: aiOf(t) })).filter((x) => x.sla.state === 'breached' || x.t.priority === 'critical' || (x.sla.state === 'risk')).sort((a, b) => (a.t.priority === 'critical' ? 0 : 1) - (b.t.priority === 'critical' ? 0 : 1) || a.sla.remaining - b.sla.remaining).slice(0, 7), [s.tickets, dept, slow, s.settings.sla]);
  const { cur, prev, bs } = d, spark = (k) => bs.map((b) => b.m[k]);
  const metrics = [
    ['Active tickets', num(live.length), <span className="dim small" key="x">{live.filter((t) => !t.agent).length} unassigned</span>, null, 'live'],
    ['Classified by AI', num(cur.count), <Delta key="x" cur={cur.count} prev={prev.count} fmt={(v) => num(v)} />, spark('count')],
    ['First response', mins(cur.frt), <Delta key="x" cur={cur.frt} prev={prev.frt} good="down" fmt={mins} />, spark('frt')],
    ['Resolution time', hours(cur.res), <Delta key="x" cur={cur.res} prev={prev.res} good="down" fmt={hours} />, spark('res')],
    ['SLA compliance', pct(cur.sla, 1), <Delta key="x" cur={cur.sla} prev={prev.sla} good="up" fmt={(v) => `${num(v * 100, 1)} pts`} />, spark('sla')],
    ['Satisfaction', `${num(cur.csat, 2)}`, <Delta key="x" cur={cur.csat} prev={prev.csat} good="up" fmt={(v) => num(v, 2)} />, spark('csat')],
    ['Escalation rate', pct(cur.escalation, 1), <Delta key="x" cur={cur.escalation} prev={prev.escalation} good="down" fmt={(v) => `${num(v * 100, 1)} pts`} />, spark('escalation')],
    ['Agent hours saved', num(cur.hoursSaved), <span key="x" className="dim small">estimate</span>, spark('hoursSaved')],
  ];
  const lab = d.daily.map((b) => dayMonth(EPOCH - b.from * DAY)), byCh = groupBy(d.rows, (r) => r.channel);
  const insights = useInsights(s, live, d.rows, days);
  return <div className="page">
    <div className="toolbar"><Seg label="Period" value={days} onChange={setDays} options={[[7, '7 days'], [30, '30 days'], [90, '90 days']]} /><Select auto label="Department" value={dept} onChange={setDept} options={[['', 'All departments'], ...DEPARTMENTS]} /><span className="grow" /><span className="dim small nowrap">Demo clock {time(now())} CET</span><Btn icon={Zap} disabled={s.incoming >= 6} title={s.incoming >= 6 ? 'All sample tickets have arrived. Reset the workspace in Settings to start again.' : undefined} onClick={ingest}>{s.incoming >= 6 ? 'All sample tickets used' : 'Simulate incoming ticket'}</Btn></div>
    <section className="ledger" aria-label="Key figures">{metrics.map(([l, v, x, sp, livek]) => <div key={l}><span className="ll">{l}{livek && <i className="livedot" title="Live from the inbox" />}</span><span className="lv num">{v}</span><span className="lx">{x}{sp && <Spark values={sp} w={56} h={18} />}</span></div>)}</section>
    <p className="dim tiny prov">Active tickets come live from the inbox. Everything else is calculated from {num(cur.count)} synthetic tickets closed in the last {days} days, median values for times, compared with the {days} days before.</p>
    <div className="cols c-6-4">
      <section className="panel"><div className="phead"><h2>Needs attention now</h2><button type="button" className="link small" onClick={() => { setUi((u) => ({ inbox: { ...u.inbox, view: 'risk', f: {}, q: '' } })); go('inbox'); }}>View all at risk</button></div>
        {urgent.length ? <ul>{urgent.map(({ t, ai }) => <li key={t.id}><button type="button" className="lrow attn" onClick={() => go('inbox', t.id)}><ThreadGlyph ticket={t} negative={ai.sentiment.label === 'negative'} /><span className="grow"><span className="strong clip" style={{ display: 'block' }}>{t.subject}</span><span className="dim small clip" style={{ display: 'block' }}>{CUSTOMER[t.customer].name}, {CATEGORY[ai.category].name.toLowerCase()}</span></span><span className="hidesm small" style={{ width: 128 }}><Person id={t.agent} /></span><span className="hidesm" style={{ width: 74 }}><Prio p={t.priority} /></span><span style={{ width: 88, textAlign: 'right' }}><SlaTimer ticket={t} /></span></button></li>)}</ul> : <Empty icon={CircleCheck} title="Nothing is urgent">All open tickets in this department are on track.</Empty>}</section>
      <section className="panel aipanel"><div className="phead"><h2>What stands out</h2><Sim>Simulated insights</Sim></div><ul>{insights.map((i) => <li key={i.t} className="insight"><h3>{i.t}</h3><p className="mid">{i.b}</p><button type="button" className="link small" onClick={i.go}>{i.a}</button></li>)}</ul></section>
    </div>
    <div className="cols c-6-4">
      <ChartPanel title={days > 60 ? 'Tickets closed per week' : 'Tickets closed per day'} legend={[{ name: 'This period', color: 'var(--s1)', line: true }, { name: 'Previous period', color: 'var(--grey)', line: true }]} table={{ cols: ['From', 'This period', 'Previous'], rows: d.daily.map((b, i) => [lab[i], b.rows.length, d.pd[i]?.rows.length ?? '']) }}><LineChart labels={lab} height={210} series={[{ name: 'Previous period', color: 'var(--grey)', values: d.pd.map((b) => b.rows.length), dash: true }, { name: 'This period', color: 'var(--s1)', values: d.daily.map((b) => b.rows.length) }]} /></ChartPanel>
      <ChartPanel title="Channels" table={{ cols: ['Channel', 'Tickets', 'Share'], rows: CHANNELS.map((c) => [c.name, num(byCh[c.id]?.length || 0), pct((byCh[c.id]?.length || 0) / cur.count)]) }}><Bars rows={CHANNELS.map((c) => { const n = byCh[c.id]?.length || 0; return { label: c.name, value: n, color: 'var(--s1)', text: `${pct(n / cur.count)}` }; }).sort((a, b) => b.value - a.value)} /><div className="divider" /><h3 style={{ marginBottom: 8 }}>Open now by channel</h3><Bars rows={CHANNELS.map((c) => ({ label: c.name, value: live.filter((t) => t.channel === c.id).length, color: 'var(--grey)' }))} /></ChartPanel>
    </div>
    <DeptTable s={s} days={days} active={dept} onPick={setDept} />
  </div>;
}
function DeptTable({ s, days, active, onPick }) {
  const rows = useMemo(() => DEPARTMENTS.map((x) => ({ ...x, m: summarise(slice({ days, dept: x.id })) })), [days]);
  return <section className="panel"><div className="phead"><h2>Department performance</h2><Sim kind="synthetic" /></div><div className="scroll"><table style={{ minWidth: 720 }}><thead><tr><th scope="col">Department</th><th scope="col" className="r">Open now</th><th scope="col" className="r">Closed</th><th scope="col" className="r">First response</th><th scope="col" className="r">Resolution</th><th scope="col" className="r">Satisfaction</th><th scope="col" style={{ width: 210 }}>SLA compliance and target</th></tr></thead><tbody>{rows.map((r) => { const tg = s.settings.deptTargets[r.id] / 100; return <tr key={r.id} style={active === r.id ? { background: 'var(--select)' } : undefined}><th scope="row"><button type="button" className="link" onClick={() => onPick(active === r.id ? '' : r.id)}>{r.name}</button></th><td className="r num">{s.tickets.filter((t) => t.dept === r.id && t.status !== 'resolved').length}</td><td className="r num">{num(r.m.count)}</td><td className="r num">{mins(r.m.frt)}</td><td className="r num">{hours(r.m.res)}</td><td className="r num">{num(r.m.csat, 2)}</td><td><span className="row"><span className="slabar" title={`Target ${pct(tg)}`}><b style={{ width: `${r.m.sla * 100}%`, background: r.m.sla < tg ? 'var(--amber)' : 'var(--teal)' }} /><u style={{ left: `${tg * 100}%` }} /></span><span className="num strong">{pct(r.m.sla, 1)}</span></span></td></tr>; })}</tbody></table></div></section>;
}
function useInsights(s, live, rows, days) {
  const out = []; const inc = s.incidents.find((i) => i.severity === 1 && i.status !== 'resolved');
  if (inc) { const v = inc.tickets.map((id) => s.tickets.find((t) => t.id === id)).filter(Boolean), vip = new Set(v.filter((t) => CUSTOMER[t.customer].vip).map((t) => t.customer)).size; out.push({ t: `${inc.id} touches ${v.length} tickets and ${vip} VIP accounts`, b: `${inc.impact} One coordinated update would answer all of them.`, a: 'Open incident', go: () => go('sla', inc.id) }); }
  const low = live.filter((t) => isLow(t, s)); if (low.length) out.push({ t: `${low.length} classification${low.length > 1 ? 's need' : ' needs'} a second look`, b: `Confidence is below ${s.settings.ai.lowConfidence}%. The least certain one is ${[...low].sort((a, b) => aiOf(a).confidence - aiOf(b).confidence)[0].id}.`, a: 'Review classifications', go: () => go('governance', 'review') });
  const moves = rebalance(s.tickets, s.agents, aiOf); if (moves.length) out.push({ t: 'Workload is uneven', b: `${moves.length} ticket${moves.length > 1 ? 's' : ''} could move to colleagues with more room in the same department.`, a: 'Review the suggestion', go: () => go('routing', 'workload') });
  const causes = Object.entries(groupBy(rows.filter((r) => r.sentiment === 'negative'), (r) => r.cause)).sort((a, b) => b[1].length - a[1].length)[0]; if (causes) out.push({ t: `“${causes[0]}” causes the most frustration`, b: `${causes[1].length} negative tickets in ${days} days share this root cause.`, a: 'See root causes', go: () => go('analytics', 'causes') });
  const risk = live.filter((t) => { const c = CUSTOMER[t.customer]; return c.vip && c.health < 55; }); if (risk.length && out.length < 4) { const who = [...new Set(risk.map((t) => CUSTOMER[t.customer].name))]; out.push({ t: `${who.length} VIP account${who.length > 1 ? 's are' : ' is'} at risk`, b: `Low account health and open tickets: ${who.join(', ')}.`, a: 'Open VIP queue', go: () => { setUi((u) => ({ inbox: { ...u.inbox, view: 'vip', f: {}, q: '' } })); go('inbox'); } }); }
  return out.slice(0, 4);
}

