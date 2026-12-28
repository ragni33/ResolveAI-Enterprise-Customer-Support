import { useLayoutEffect, useRef, useState } from 'react';
import { Table2, ChartNoAxesColumn } from 'lucide-react';
import { IconBtn, Sim, cx } from './ui.jsx';
import { num } from '../logic/format.js';

function useWidth() { const ref = useRef(null), [w, setW] = useState(600); useLayoutEffect(() => { const el = ref.current, f = () => el.clientWidth && setW(el.clientWidth); f(); const o = new ResizeObserver(f); o.observe(el); return () => o.disconnect(); }, []); return [ref, w]; }
const nice = (m) => { if (m <= 0) return 1; const p = 10 ** Math.floor(Math.log10(m)), f = m / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; };
export function Legend({ items }) { return <div className="legend">{items.map((i) => <span key={i.name}><i className={i.line ? 'ln' : ''} style={{ background: i.color }} />{i.name}</span>)}</div>; }

/** Panel around a chart with provenance label and a table view of the same numbers. */
export function ChartPanel({ title, kind = 'synthetic', legend, table, children, tools, note, className }) {
  const [t, setT] = useState(false);
  return <section className={cx('panel', className)}><div className="phead"><h2>{title}</h2>{tools}<Sim kind={kind} />{table && <IconBtn icon={t ? ChartNoAxesColumn : Table2} size={16} label={t ? 'Show chart' : 'Show as table'} aria-pressed={t} onClick={() => setT(!t)} />}</div>
    <div className="pbody">{t ? <div className="scroll" style={{ maxHeight: 280, margin: '-14px' }}><table><thead><tr>{table.cols.map((c, i) => <th key={c} scope="col" className={i ? 'r' : ''}>{c}</th>)}</tr></thead><tbody>{table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={j ? 'r num' : ''}>{c}</td>)}</tr>)}</tbody></table></div> : <>{legend && <div style={{ marginBottom: 10 }}><Legend items={legend} /></div>}{children}</>}{note && <p className="dim tiny" style={{ marginTop: 10 }}>{note}</p>}</div></section>;
}

export function LineChart({ series, labels, height = 190, format = (v) => num(v), min = 0, max, band, split, splitLabel }) {
  const [ref, w] = useWidth(), [hi, setHi] = useState(null);
  const n = labels.length, L = 40, R = 10, T = 10, B = 22;
  const all = [...series.flatMap((s) => s.values), ...(band ? band.map((b) => b?.hi) : [])].filter((v) => v != null);
  const top = max ?? nice(Math.max(...all)); const x = (i) => L + (i / Math.max(1, n - 1)) * (w - L - R), y = (v) => T + (1 - (v - min) / (top - min)) * (height - T - B);
  const path = (vs) => { let d = '', pen = false; vs.forEach((v, i) => { if (v == null) { pen = false; return; } d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`; pen = true; }); return d; };
  const ticks = [0, 1, 2, 3, 4].map((k) => min + ((top - min) * k) / 4);
  const step = Math.max(1, Math.ceil(n / Math.max(2, Math.floor((w - L) / 76))));
  const bandPts = band && band.map((b, i) => [b, i]).filter(([b]) => b);
  const move = (e) => { const r = ref.current.getBoundingClientRect(); const px = (e.clientX - r.left) * (w / r.width); setHi(Math.max(0, Math.min(n - 1, Math.round(((px - L) / (w - L - R)) * (n - 1))))); };
  return <div className="chart" ref={ref} onPointerMove={move} onPointerLeave={() => setHi(null)}><svg height={height} viewBox={`0 0 ${w} ${height}`} role="img" aria-label={`Line chart: ${series.map((s) => s.name).join(', ')}`}>
    {ticks.map((t) => <g key={t}><path d={`M${L} ${y(t)}H${w - R}`} stroke="var(--line)" /><text x={L - 8} y={y(t) + 4} textAnchor="end">{format(t)}</text></g>)}
    {labels.map((l, i) => i % step === 0 && i < n - step / 2 && <text key={i} x={x(i)} y={height - 4} textAnchor={i ? 'middle' : 'start'}>{l}</text>)}
    {bandPts?.length > 0 && <path d={`M${bandPts.map(([b, i]) => `${x(i)} ${y(b.hi)}`).join('L')}L${[...bandPts].reverse().map(([b, i]) => `${x(i)} ${y(b.lo)}`).join('L')}Z`} fill="var(--ai)" opacity=".16" />}
    {split != null && <g><path d={`M${x(split)} ${T}V${height - B}`} stroke="var(--line-strong)" /><text x={x(split) + 6} y={T + 8}>{splitLabel}</text></g>}
    {series.map((s) => <path key={s.name} d={path(s.values)} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={s.dash ? '4 5' : undefined} />)}
    {hi != null && <g><path d={`M${x(hi)} ${T}V${height - B}`} stroke="var(--ink-3)" />{series.map((s) => s.values[hi] != null && <circle key={s.name} cx={x(hi)} cy={y(s.values[hi])} r="4" fill={s.color} stroke="var(--surface)" strokeWidth="2" />)}</g>}
  </svg>{hi != null && <div className="tipbox" style={{ top: 4, ...(x(hi) > w * .6 ? { right: w - x(hi) + 12 } : { left: x(hi) + 12 }) }}><b>{labels[hi]}</b>{series.map((s) => s.values[hi] != null && <div key={s.name}><i style={{ background: s.color }} />{s.name} <b>{format(s.values[hi])}</b></div>)}{band?.[hi] && <div>Range {format(band[hi].lo)} to {format(band[hi].hi)}</div>}</div>}</div>;
}
export function Spark({ values, color = 'var(--ink-3)', w = 74, h = 22 }) { const v = values.filter((x) => x != null), lo = Math.min(...v), hi = Math.max(...v), y = (x) => 2 + (1 - (x - lo) / (hi - lo || 1)) * (h - 4); const pts = values.map((x, i) => (x == null ? null : `${((i / (values.length - 1)) * (w - 5) + 1).toFixed(1)} ${y(x).toFixed(1)}`)).filter(Boolean); return <svg width={w} height={h} aria-hidden="true" style={{ flex: 'none' }}><path d={`M${pts.join('L')}`} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" /><circle cx={pts.at(-1).split(' ')[0]} cy={pts.at(-1).split(' ')[1]} r="2.2" fill={color} /></svg>; }
/** rows: {label,value,color,mark,text,onClick,tip} */
export function Bars({ rows, format = (v) => num(v), max }) { const m = max ?? Math.max(...rows.map((r) => Math.max(r.value || 0, r.mark || 0))) * 1.02; return <div className="bars">{rows.map((r) => { const T = r.onClick ? 'button' : 'span'; return [<T key={`${r.label}l`} className="lb" title={r.label} onClick={r.onClick}>{r.label}</T>, <div key={`${r.label}b`} className="tr" title={r.tip || `${r.label}: ${r.text ?? format(r.value)}`}><b style={{ width: `${((r.value || 0) / m) * 100}%`, '--c': r.color }} />{r.mark != null && <u style={{ left: `${(r.mark / m) * 100}%` }} title={r.markTip} />}</div>, <span key={`${r.label}v`} className="vl num strong">{r.text ?? format(r.value)}</span>]; })}</div>; }
export function Heatmap({ rows, cols, values, format = (v) => num(v), rowWidth = 'max-content', onCell, colEvery = 1, showValues = true, tone = '--heat', cell }) {
  const max = Math.max(...values.flat(), 1e-9);
  return <div className="scroll"><div className="heat" style={{ gridTemplateColumns: `${rowWidth} repeat(${cols.length}, minmax(${cell || 22}px, 1fr))` }}><span />{cols.map((c, i) => <span key={i} className="h" title={c}>{i % colEvery === 0 ? c : ''}</span>)}{rows.map((r, i) => [<span className="l" key={`l${i}`}>{r}</span>, ...cols.map((c, j) => { const v = values[i][j], a = v / max; const T = onCell && v ? 'button' : 'span'; return <T key={`${i}-${j}`} className="c" onClick={onCell && v ? () => onCell(i, j) : undefined} title={`${r}, ${c}: ${format(v)}`} aria-label={`${r}, ${c}: ${format(v)}`} style={{ background: v ? `rgb(var(${tone}) / ${(0.09 + a * .85).toFixed(2)})` : 'var(--sunken)', color: a > .62 ? '#0f1f1c' : 'var(--ink)' }}>{showValues && v ? format(v) : ''}</T>; })])}</div></div>;
}
export const SENT_COLOR = { positive: 'var(--teal)', neutral: 'var(--line-strong)', negative: 'var(--red)' };
/** Diverging bars: positive share grows up, negative share grows down. */
export function SentimentColumns({ data, height = 190 }) {
  const [ref, w] = useWidth(), [hi, setHi] = useState(null); const L = 36, B = 20, mid = height * .47, m = Math.max(.1, ...data.flatMap((d) => [d.positive, d.negative])); const cw = (w - L) / data.length, sc = (v) => (v / m) * (mid - 12), scn = (v) => (v / m) * (mid - 12);
  const every = Math.max(1, Math.ceil(data.length / ((w - L) / 60)));
  return <div className="chart" ref={ref} onPointerLeave={() => setHi(null)}><svg height={height} viewBox={`0 0 ${w} ${height}`} role="img" aria-label="Positive and negative sentiment share per period"><text x="0" y="14">{Math.round(m * 100)}%</text><text x="0" y={mid + 4}>0</text><text x="0" y={height - B - 2}>{Math.round(m * 100)}%</text><path d={`M${L} ${mid}H${w}`} stroke="var(--line-strong)" />{data.map((d, i) => { const bw = Math.min(26, cw - 4), x = L + i * cw + (cw - bw) / 2; return <g key={i} onPointerEnter={() => setHi(i)}><rect x={L + i * cw} y="0" width={cw} height={height - B} fill={hi === i ? 'var(--hover)' : 'transparent'} /><rect x={x} width={bw} rx="3" y={mid - 1 - sc(d.positive)} height={sc(d.positive)} fill="var(--teal)" /><rect x={x} width={bw} rx="3" y={mid + 1} height={scn(d.negative)} fill="var(--red)" />{i % every === 0 && <text x={x + bw / 2} y={height - 4} textAnchor="middle">{d.label}</text>}</g>; })}</svg>{hi != null && <div className="tipbox" style={{ top: 0, ...(hi > data.length / 2 ? { right: w - (L + hi * cw) + 8 } : { left: L + (hi + 1) * cw + 8 }) }}><b>{data[hi].label}</b><div><i style={{ background: 'var(--teal)' }} />Positive {Math.round(data[hi].positive * 100)}%</div><div><i style={{ background: 'var(--grey)' }} />Neutral {Math.round((1 - data[hi].positive - data[hi].negative) * 100)}%</div><div><i style={{ background: 'var(--red)' }} />Negative {Math.round(data[hi].negative * 100)}%</div></div>}</div>;
}
