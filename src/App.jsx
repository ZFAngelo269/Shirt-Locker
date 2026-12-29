import { useEffect, useState } from 'react'
import Collection from './pages/Collection'
import Calendar from './pages/Calendar'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'
import './calendar.css'

const TABS = [
  ['collection', 'Collection'],
  ['calendar', 'Calendar'],
  ['analytics', 'Analytics'],
  ['settings', 'Settings'],
]

export default function App() {
  const [tab, setTab] = useState(() => {
    const h = window.location.hash.slice(1)
    return TABS.some(([k]) => k === h) ? h : 'collection'
  })

  useEffect(() => {
    window.location.hash = tab
  }, [tab])

  return (
    <>
      <header className="top">
        <div className="inner">
          <h1>Shirt Locker</h1>
          <nav className="tabs">
            {TABS.map(([k, label]) => (
              <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="wrap">
        {tab === 'collection' && <Collection />}
        {tab === 'calendar' && <Calendar />}
        {tab === 'analytics' && <Analytics />}
        {tab === 'settings' && <Settings />}
      </main>
    </>
  )
}
