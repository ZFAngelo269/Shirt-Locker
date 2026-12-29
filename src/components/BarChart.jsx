import { useState } from 'react'

// Simple horizontal bar chart. rows = [{ label, value }]
export default function BarChart({ title, rows, limit = null, colorFor }) {
  const [all, setAll] = useState(false)
  const shown = limit && !all ? rows.slice(0, limit) : rows
  const max = Math.max(1, ...rows.map((r) => r.value))

  return (
    <section className="chart">
      <h3>{title}</h3>

      {rows.length === 0 ? (
        <p className="hint">Nothing to show yet.</p>
      ) : (
        <ul className="bars">
          {shown.map((r) => (
            <li key={r.label}>
              <span className="lbl" title={r.label}>{r.label}</span>
              <span className="track">
                <span className="fill" style={{ width: `${(r.value / max) * 100}%`, background: colorFor?.(r.label) }} />
              </span>
              <span className="val">{r.value}</span>
            </li>
          ))}
        </ul>
      )}

      {limit && rows.length > limit && (
        <button className="more" onClick={() => setAll(!all)}>
          {all ? `Show top ${limit}` : `Show all ${rows.length}`}
        </button>
      )}
    </section>
  )
}
