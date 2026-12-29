import { useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import { seasonLabel } from '../components/ShirtCard'
import Randomizer from '../components/Randomizer'

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// Local-time YYYY-MM-DD (toISOString would shift the day in UTC).
const ymd = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const nice = (s) =>
  new Date(`${s}T00:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
const short = (s) => new Date(`${s}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
const label = (s) => `${s.team} ${seasonLabel(s)} · ${s.type}${s.brand ? ` · ${s.brand}` : ''}`

export default function Calendar() {
  const [month, setMonth] = useState(() => {
    const n = new Date()
    return new Date(n.getFullYear(), n.getMonth(), 1)
  })
  const [wears, setWears] = useState([])
  const [shirts, setShirts] = useState([])
  const [selected, setSelected] = useState(null)
  const [preset, setPreset] = useState(null) // shirt id chosen by the randomizer
  const [error, setError] = useState('')

  // 6 weeks of cells starting on the Sunday on/before the 1st.
  const cells = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) =>
        new Date(month.getFullYear(), month.getMonth(), 1 - month.getDay() + i)
      ),
    [month]
  )
  const from = ymd(cells[0])
  const to = ymd(cells[41])
  const today = ymd(new Date())

  const load = () => api.wears(from, to).then(setWears).catch((e) => setError(e.message))

  useEffect(() => { load() }, [from, to])
  useEffect(() => { api.list({}).then(setShirts).catch((e) => setError(e.message)) }, [])

  const byDay = useMemo(() => {
    const m = {}
    wears.forEach((w) => { (m[w.wear_date] ||= []).push(w) })
    return m
  }, [wears])

  const shift = (n) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1))
  const goToday = () => { const n = new Date(); setMonth(new Date(n.getFullYear(), n.getMonth(), 1)) }

  // From the randomizer: open today's panel with the picked shirt preselected.
  const wearToday = (shirt) => {
    goToday()
    setPreset(shirt.id)
    setSelected(today)
  }

  const closePanel = () => { setSelected(null); setPreset(null) }

  return (
    <>
      {error && <div className="alert">{error}</div>}

      <div className="cal-layout">
        <section>
          <div className="cal-head">
            <button className="btn ghost sm" onClick={() => shift(-1)} aria-label="Previous month">Prev</button>
            <h2>{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2>
            <button className="btn ghost sm" onClick={() => shift(1)} aria-label="Next month">Next</button>
            <button className="btn ghost sm" onClick={goToday}>Today</button>
          </div>

          <div className="cal-grid">
            {DOW.map((d) => <div key={d} className="dow">{d}</div>)}
            {cells.map((d) => {
              const k = ymd(d)
              const list = byDay[k] || []
              const cls = ['day', d.getMonth() !== month.getMonth() && 'out', k === today && 'today', k === selected && 'sel']
                .filter(Boolean).join(' ')
              return (
                <button key={k} className={cls} onClick={() => setSelected(k)} aria-label={nice(k)}>
                  <span className="num">{d.getDate()}</span>
                  <span className="thumbs">
                    {list.slice(0, 3).map((w) => <img key={w.id} src={w.shirt.image_url} alt="" />)}
                    {list.length > 3 && <em>+{list.length - 3}</em>}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <Randomizer shirts={shirts} today={today} onUse={wearToday} />
      </div>

      {selected && (
        <DayPanel
          date={selected}
          entries={byDay[selected] || []}
          shirts={shirts}
          presetShirtId={preset}
          onClose={closePanel}
          onChanged={load}
        />
      )}
    </>
  )
}

function DayPanel({ date, entries, shirts, presetShirtId, onClose, onChanged }) {
  const presetOk =
    presetShirtId != null &&
    shirts.some((s) => s.id === presetShirtId) &&
    !entries.some((w) => w.shirt_id === presetShirtId)

  const [shirtId, setShirtId] = useState(presetOk ? String(presetShirtId) : '')
  const [warning, setWarning] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const available = shirts.filter((s) => !entries.some((w) => w.shirt_id === s.id))

  const add = async (force = false) => {
    setError('')
    setBusy(true)
    try {
      if (!force) {
        const c = await api.checkWear(shirtId, date)
        if (c.conflict) { setWarning(c); setBusy(false); return }
      }
      await api.addWear(Number(shirtId), date)
      setShirtId('')
      setWarning(null)
      await onChanged()
    } catch (e) {
      setError(e.message)
    }
    setBusy(false)
  }

  const remove = async (w) => {
    try { await api.removeWear(w.id); await onChanged() } catch (e) { setError(e.message) }
  }

  return (
    <div className="overlay">
      <div className="modal">
        <h2>{nice(date)}</h2>
        {error && <div className="alert">{error}</div>}

        {entries.length === 0 ? (
          <p className="hint">No shirt marked for this day yet.</p>
        ) : (
          entries.map((w) => (
            <div className="entry" key={w.id}>
              <img src={w.shirt.image_url} alt="" />
              <span>{label(w.shirt)}</span>
              <button className="btn danger sm" onClick={() => remove(w)}>Remove</button>
            </div>
          ))
        )}

        {shirts.length === 0 ? (
          <p className="hint">Add some shirts in the Collection tab first.</p>
        ) : (
          <label>
            Add a shirt
            <select value={shirtId} onChange={(e) => { setShirtId(e.target.value); setWarning(null) }}>
              <option value="">Select a shirt…</option>
              {available.map((s) => <option key={s.id} value={s.id}>{label(s)}</option>)}
            </select>
          </label>
        )}

        {warning && (
          <div className="warn" role="alert">
            <span>
              This shirt is also marked on {short(warning.nearest_date)}, only {warning.gap} {warning.gap === 1 ? 'day' : 'days'} away.
              Your rule is at least {warning.days} days between wears.
            </span>
            <div className="actions">
              <button className="btn ghost sm" onClick={() => { setWarning(null); setShirtId('') }}>Choose another</button>
              <button className="btn save sm" disabled={busy} onClick={() => add(true)}>Add anyway</button>
            </div>
          </div>
        )}

        <div className="actions">
          <button className="btn ghost" onClick={onClose}>Done</button>
          {!warning && (
            <button className="btn save" disabled={!shirtId || busy} onClick={() => add()}>Add to this day</button>
          )}
        </div>
      </div>
    </div>
  )
}
