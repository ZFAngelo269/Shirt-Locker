import { useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import { Columns, Donut, Ranked } from '../components/charts'
import { seasonLabel } from '../components/ShirtCard'
import '../analytics.css'

// ---------- dates ----------
const ymd = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const parse = (s) => new Date(`${s}T00:00:00`)
const fmt = (s) => parse(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
const ago = (last, today) => {
  const n = Math.round((parse(today) - parse(last)) / 86400000)
  return n === 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`
}
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const startOf = (unit, d) =>
  unit === 'month' ? new Date(d.getFullYear(), d.getMonth(), 1) : unit === 'week' ? addDays(d, -((d.getDay() + 6) % 7)) : d
const nextOf = (unit, d) =>
  unit === 'month' ? new Date(d.getFullYear(), d.getMonth() + 1, 1) : addDays(d, unit === 'week' ? 7 : 1)

// Wears over time: daily for short ranges, weekly for ~6 months, monthly beyond that.
function buildTrend(range, daily) {
  const from = parse(range.from)
  const to = parse(range.to)
  const unit = range.days <= 31 ? 'day' : range.days <= 190 ? 'week' : 'month'

  const counts = new Map()
  daily.forEach(({ date, n }) => {
    const k = ymd(startOf(unit, parse(date)))
    counts.set(k, (counts.get(k) || 0) + n)
  })

  const short = { month: 'short', day: 'numeric' }
  const out = []
  for (let cur = startOf(unit, from); cur <= to; cur = nextOf(unit, cur)) {
    out.push({
      label: unit === 'month' ? cur.toLocaleDateString(undefined, { month: 'short', year: '2-digit' }) : cur.toLocaleDateString(undefined, short),
      full:
        unit === 'month'
          ? cur.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
          : unit === 'week'
            ? `Week of ${cur.toLocaleDateString(undefined, { ...short, year: 'numeric' })}`
            : cur.toLocaleDateString(undefined, { ...short, year: 'numeric' }),
      value: counts.get(ymd(cur)) || 0,
    })
  }
  return out
}

// ---------- chart data ----------
const RANGES = [['7d', '7 days'], ['1m', '1 month'], ['6m', '6 months'], ['1y', '1 year'], ['all', 'All time']]
const RANGE_TEXT = { '7d': 'last 7 days', '1m': 'last month', '6m': 'last 6 months', '1y': 'last year', all: 'all time' }

const FIXED = { Others: '#b8bfba', Multicolor: 'url(#multi)' } // keeps the Multicolor gradient

// metric 'owned' counts shirts, 'worn' counts wears inside the selected range
// ci = merge labels that differ only by letter case (used for free-text tournaments)
const group = (shirts, keyFn, metric, ci = false) => {
  const m = new Map()
  shirts.forEach((s) => {
    const label = keyFn(s) || 'Unknown'
    const k = ci ? label.toLowerCase() : label
    const cur = m.get(k) || { label, value: 0 }
    cur.value += metric === 'worn' ? s.worn_count : 1
    m.set(k, cur)
  })
  const rows = [...m.values()].filter((r) => r.value > 0)
  const total = rows.reduce((n, r) => n + r.value, 0)
  return rows.map((r) => ({ ...r, pct: Math.round((r.value / total) * 1000) / 10 }))
}
const byValue = (rows) => [...rows].sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))
const bySeason = (rows) => [...rows].sort((a, b) => parseInt(a.label) - parseInt(b.label) || a.label.localeCompare(b.label))

const byName = (a, b) => a.team.localeCompare(b.team)
const SORTS = {
  most: ['Most worn', (a, b) => b.worn_count - a.worn_count || byName(a, b)],
  least: ['Least worn', (a, b) => a.worn_count - b.worn_count || byName(a, b)],
  recent: ['Worn most recently', (a, b) => (b.last_worn || '').localeCompare(a.last_worn || '') || byName(a, b)],
  stale: ['Longest since worn', (a, b) => (a.last_worn || '').localeCompare(b.last_worn || '') || byName(a, b)],
}
const n1 = (n) => String(Math.round(n * 10) / 10)

export default function Analytics() {
  const today = ymd(new Date())
  const [range, setRange] = useState('all')
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [metric, setMetric] = useState('owned')
  const [sort, setSort] = useState('most')
  const [tourFilter, setTourFilter] = useState('all') // all | Club | International

  const [saved, setSaved] = useState([])
  useEffect(() => { api.colors().then(setSaved).catch(() => {}) }, [])
  const colorFor = useMemo(() => {
    const map = new Map(saved.map((c) => [c.title.toLowerCase(), c.hex]))
    return (label) => FIXED[label] || map.get(String(label).toLowerCase()) || '#b8bfba'
  }, [saved])

  useEffect(() => {
    setError('')
    api.analytics(today, range).then(setData).catch((e) => setError(e.message))
  }, [today, range])

  const shirts = data?.shirts
  const unit = metric === 'owned' ? 'shirts' : 'wears'

  const charts = useMemo(() => {
    if (!shirts) return []
    return [
      { title: 'By team', kind: 'ranked', limit: 8, rows: byValue(group(shirts, (s) => s.team.trim(), metric)) },
      { title: 'By brand', kind: 'ranked', limit: 8, rows: byValue(group(shirts, (s) => (s.brand || '').trim(), metric)) },
      { title: 'By season', kind: 'columns', rows: bySeason(group(shirts, seasonLabel, metric)) },
      { title: 'By shirt type', kind: 'donut', rows: byValue(group(shirts, (s) => s.type, metric)) },
      { title: 'By sleeve length', kind: 'donut', rows: byValue(group(shirts, (s) => s.sleeve, metric)) },
      { title: 'By color', kind: 'ranked', limit: 8, colorFor, rows: byValue(group(shirts, (s) => s.color, metric)) },
      { title: 'By audience', kind: 'donut', rows: byValue(group(shirts, (s) => s.audience, metric)) },
    ]
  }, [shirts, metric, colorFor])

  // Competition (Club vs International) and the tournaments entered under it
  // live in their own section, apart from the general breakdown.
  const competition = useMemo(() => {
    if (!shirts) return { split: [], tournaments: [] }
    const entered = shirts.filter((s) => (s.tournament || '').trim() && (tourFilter === 'all' || s.competition === tourFilter))
    return {
      split: byValue(group(shirts, (s) => s.competition, metric)),
      tournaments: byValue(group(entered, (s) => s.tournament.trim(), metric, true)),
    }
  }, [shirts, metric, tourFilter])

  const trend = useMemo(() => (data ? buildTrend(data.range, data.daily) : []), [data])

  if (error) return <div className="alert">{error}</div>
  if (!data) return <p className="muted">Loading analytics…</p>
  if (shirts.length === 0) return <p className="muted">No shirts yet. Add some in the Collection tab to see analytics.</p>

  // ---------- range-constrained averages ----------
  const total = shirts.reduce((n, s) => n + s.worn_count, 0)
  const worn = shirts.filter((s) => s.worn_count > 0).length
  const perShirt = total / shirts.length
  const perWeek = total / (Math.max(data.range.days, 7) / 7) // never extrapolate a range shorter than a week
  const top = [...shirts].sort(SORTS.most[1])[0]
  const log = [...shirts].sort(SORTS[sort][1])
  const rangeText = RANGE_TEXT[range]
  const href = (dataset, format) => api.exportUrl({ dataset, format, range, today })

  const renderChart = (c) =>
    c.kind === 'columns' ? <Columns rows={c.rows} unit={unit} />
    : c.kind === 'donut' ? <Donut rows={c.rows} unit={unit} />
    : <Ranked rows={c.rows} unit={unit} limit={c.limit} colorFor={c.colorFor} />

  return (
    <>
      <div className="an-bar">
        <h2>Analytics</h2>
        <div className="seg" role="group" aria-label="Date range">
          {RANGES.map(([k, label]) => (
            <button key={k} className={range === k ? 'on' : ''} onClick={() => setRange(k)}>{label}</button>
          ))}
        </div>
      </div>
      <p className="hint range-note">
        The date range applies to times worn, the averages, the trend and the wear log counts ({rangeText}).
      </p>

      <div className="stats">
        <div className="stat"><b>{shirts.length}</b><span>Shirts in the collection</span></div>
        <div className="stat"><b>{total}</b><span>Wears, {rangeText}</span></div>
        <div className="stat"><b>{n1(perShirt)}</b><span>Avg wears per shirt, {rangeText}</span></div>
        <div className="stat"><b>{n1(perWeek)}</b><span>Avg wears per week, {rangeText}</span></div>
        <div className="stat">
          <b>{Math.round((worn / shirts.length) * 100)}%</b>
          <span>{worn} of {shirts.length} shirts worn, {rangeText}</span>
        </div>
        <div className="stat">
          <b className="txt">{top.worn_count > 0 ? `${top.team} ${seasonLabel(top)}` : '—'}</b>
          <span>{top.worn_count > 0 ? `Most worn (${top.worn_count}×), ${rangeText}` : `Most worn, ${rangeText}`}</span>
        </div>
      </div>

      <section className="chart wide">
        <h3>Wears over time</h3>
        {trend.every((t) => t.value === 0) ? <p className="hint">No wears in this range yet.</p> : <Columns rows={trend} unit="wears" />}
      </section>

      <div className="an-bar">
        <h2>Collection breakdown</h2>
        <div className="seg" role="group" aria-label="Chart metric">
          <button className={metric === 'owned' ? 'on' : ''} onClick={() => setMetric('owned')}>Shirts owned</button>
          <button className={metric === 'worn' ? 'on' : ''} onClick={() => setMetric('worn')}>Times worn</button>
        </div>
      </div>

      <div className="charts">
        {charts.map((c) => (
          <section className="chart" key={c.title}>
            <h3>{c.title}</h3>
            {c.rows.length === 0 ? <p className="hint">Nothing to show for this range.</p> : renderChart(c)}
          </section>
        ))}
      </div>

      <div className="an-bar">
        <h2>Competitions &amp; tournaments</h2>
      </div>
      <p className="hint range-note">
        Follows the Shirts owned / Times worn switch above. Shirts saved before these fields existed show as Unknown, or are left out of the tournament chart.
      </p>
      <div className="charts">
        <section className="chart">
          <h3>Club vs International</h3>
          {competition.split.length === 0 ? <p className="hint">Nothing to show for this range.</p> : <Donut rows={competition.split} unit={unit} />}
        </section>

        <section className="chart">
          <h3>By tournament</h3>
          <div className="seg" role="group" aria-label="Tournament competition filter">
            {[['all', 'All'], ['Club', 'Club'], ['International', 'International']].map(([k, label]) => (
              <button key={k} className={tourFilter === k ? 'on' : ''} onClick={() => setTourFilter(k)}>{label}</button>
            ))}
          </div>
          {competition.tournaments.length === 0
            ? <p className="hint">No tournaments to show for this range.</p>
            : <Ranked key={tourFilter} rows={competition.tournaments} unit={unit} limit={8} />}
        </section>
      </div>

      <section>
        <div className="an-bar">
          <h2>Wear log</h2>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort wear log">
            {Object.entries(SORTS).map(([k, [name]]) => <option key={k} value={k}>{name}</option>)}
          </select>
        </div>

        <ul className="wl-list">
          {log.map((s) => (
            <li className="wl-row" key={s.id}>
              <img src={s.image_url} alt="" />
              <div>
                <div className="name">{s.team} {seasonLabel(s)}</div>
                <div className="meta">{s.type}{s.brand ? ` · ${s.brand}` : ''} · {s.color}{s.audience ? ` · ${s.audience}` : ''}{s.tournament ? ` · ${s.tournament}` : ''}</div>
              </div>
              <div className="wl-count">
                <b>{s.worn_count}×</b>
                <div className="meta">
                  {s.last_worn
                    ? `Last: ${fmt(s.last_worn)} (${ago(s.last_worn, today)}) · ${s.worn_total} all-time`
                    : 'Never worn'}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="export">
        <div className="an-bar"><h2>Export data</h2></div>
        <p className="hint">
          Uses the selected range ({rangeText}). The wear log has one row per wear, ready for pandas, Excel or Power BI.
        </p>
        <div className="exp">
          <span>Shirt summary</span>
          <a className="btn ghost sm" href={href('shirts', 'csv')}>CSV</a>
          <a className="btn ghost sm" href={href('shirts', 'json')}>JSON</a>
          <span>Wear log</span>
          <a className="btn ghost sm" href={href('wears', 'csv')}>CSV</a>
          <a className="btn ghost sm" href={href('wears', 'json')}>JSON</a>
        </div>
      </section>
    </>
  )
}
