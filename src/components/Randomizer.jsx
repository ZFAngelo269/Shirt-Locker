import { useEffect, useState } from 'react'
import { api } from '../api'
import { seasonLabel } from './ShirtCard'
import '../randomizer.css'

const label = (s) => `${s.team} ${seasonLabel(s)} · ${s.type}${s.brand ? ` · ${s.brand}` : ''}`

export default function Randomizer({ shirts, today, onUse }) {
  const [excluded, setExcluded] = useState([])
  const [rested, setRested] = useState(false)
  const [pick, setPick] = useState(null)
  const [pool, setPool] = useState(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setExcluded(shirts.filter((s) => s.random_excluded).map((s) => s.id))
  }, [shirts])

  const roll = async () => {
    setBusy(true)
    setNote('')
    try {
      const params = { date: today, rested: rested ? 1 : 0 }
      if (pick) params.skip = pick.id
      const r = await api.randomPick(params)
      setPick(r.shirt)
      setPool(r.pool)
      if (!r.shirt) setNote(r.reason)
    } catch (e) {
      setNote(e.message)
    }
    setBusy(false)
  }

  const toggle = async (id) => {
    const prev = excluded
    const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    setExcluded(next)
    try {
      await api.saveExcluded(next)
    } catch (e) {
      setExcluded(prev)
      setNote(e.message)
    }
  }

  return (
    <aside className="rand">
      <h2>Random pick</h2>

      <div className="pick">
        {pick ? (
          <>
            <img src={pick.image_url} alt={`${pick.team} shirt`} />
            <strong>{pick.team}</strong>
            <span>{seasonLabel(pick)} · {pick.type}{pick.brand ? ` · ${pick.brand}` : ''}</span>
            <span>{pick.color} · {pick.sleeve} · Size {pick.size}</span>
          </>
        ) : (
          <span>Press the button for a surprise.</span>
        )}
      </div>

      {note && <p className="hint" role="status">{note}</p>}
      {pick && pool != null && <p className="hint">Picked from {pool} {pool === 1 ? 'shirt' : 'shirts'}.</p>}

      <label className="check">
        <input type="checkbox" checked={rested} onChange={(e) => setRested(e.target.checked)} />
        Skip shirts worn within my timeframe
      </label>

      <div className="actions">
        <button className="btn save" onClick={roll} disabled={busy || shirts.length === 0}>
          {pick ? 'Pick another' : 'Pick a shirt'}
        </button>
        {pick && <button className="btn ghost" onClick={() => onUse(pick)}>Wear it today</button>}
      </div>

      <button className="linkish" onClick={() => setOpen(!open)} aria-expanded={open}>
        Excluded shirts ({excluded.length}){open ? ' · hide' : ''}
      </button>

      {open && (
        <div className="ex-list">
          {shirts.length === 0 && <p className="hint">No shirts yet.</p>}
          {shirts.map((s) => (
            <label key={s.id} className={`ex${excluded.includes(s.id) ? ' on' : ''}`}>
              <input type="checkbox" checked={excluded.includes(s.id)} onChange={() => toggle(s.id)} />
              <img src={s.image_url} alt="" />
              <span>{label(s)}</span>
            </label>
          ))}
          <p className="hint">Ticked shirts are never picked.</p>
        </div>
      )}
    </aside>
  )
}
