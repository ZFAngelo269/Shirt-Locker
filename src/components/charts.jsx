import { useState } from 'react'
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'

const GREEN = '#14532d'
const PALETTE = ['#14532d', '#f2c230', '#2b7de9', '#d1344b', '#7b4bb7', '#f28c28', '#2e8b57', '#8a8f94']

const singular = (u) => u.replace(/s$/, '')

function Tip({ active, payload, unit }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="tip">
      <b>{p.full ?? p.label}</b>
      <span>
        {p.value} {p.value === 1 ? singular(unit) : unit}
        {p.pct != null ? ` · ${p.pct}%` : ''}
      </span>
    </div>
  )
}

const Tick = ({ x, y, payload }) => (
  <text x={x} y={y} dy={4} textAnchor="end" fontSize={12} fill="#10201a">
    <title>{payload.value}</title>
    {payload.value.length > 14 ? `${payload.value.slice(0, 13)}…` : payload.value}
  </text>
)

// Horizontal ranking bars. colorFor(label) may return a color or a gradient url.
export function RankBars({ rows, unit, colorFor }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(120, rows.length * 30 + 16)}>
      <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 28, bottom: 4, left: 0 }}>
        <defs>
          <linearGradient id="multi" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#d32f2f" />
            <stop offset="35%" stopColor="#f2c230" />
            <stop offset="70%" stopColor="#2e8b57" />
            <stop offset="100%" stopColor="#1e66d0" />
          </linearGradient>
        </defs>
        <CartesianGrid horizontal={false} strokeDasharray="3 3" />
        <XAxis type="number" hide allowDecimals={false} />
        <YAxis type="category" dataKey="label" width={96} interval={0} tick={<Tick />} axisLine={false} tickLine={false} />
        <Tooltip cursor={{ fill: 'rgba(0,0,0,.05)' }} content={<Tip unit={unit} />} />
        <Bar dataKey="value" radius={[0, 6, 6, 0]} fill={GREEN} label={{ position: 'right', fontSize: 12 }}>
          {rows.map((r) => (
            <Cell key={r.label} fill={colorFor?.(r.label) ?? GREEN} stroke="rgba(0,0,0,.18)" />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

// RankBars with a "show all" toggle for long lists.
export function Ranked({ rows, limit = 8, ...rest }) {
  const [all, setAll] = useState(false)
  const shown = limit && !all ? rows.slice(0, limit) : rows
  return (
    <>
      <RankBars rows={shown} {...rest} />
      {limit && rows.length > limit && (
        <button className="more" onClick={() => setAll(!all)}>
          {all ? `Show top ${limit}` : `Show all ${rows.length}`}
        </button>
      )}
    </>
  )
}

// Vertical columns, used for seasons and the wears-over-time trend.
export function Columns({ rows, unit }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey="label" tick={{ fontSize: 11 }} interval="preserveStartEnd" minTickGap={16} />
        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
        <Tooltip cursor={{ fill: 'rgba(0,0,0,.05)' }} content={<Tip unit={unit} />} />
        <Bar dataKey="value" fill={GREEN} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

// Part-to-whole donut.
export function Donut({ rows, unit }) {
  return (
    <ResponsiveContainer width="100%" height={250}>
      <PieChart>
        <Pie data={rows} dataKey="value" nameKey="label" innerRadius={52} outerRadius={84} paddingAngle={2} stroke="#fff">
          {rows.map((r, i) => <Cell key={r.label} fill={PALETTE[i % PALETTE.length]} />)}
        </Pie>
        <Tooltip content={<Tip unit={unit} />} />
        <Legend verticalAlign="bottom" iconType="circle" />
      </PieChart>
    </ResponsiveContainer>
  )
}
